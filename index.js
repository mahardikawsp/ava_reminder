const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const startScheduler = require("./scheduler");
const startSchedulerEvery3Hours = require("./scheduler");
const { handleCommand } = require("./handlers/commands");
const { startInternalApi } = require("./internal-api");

const fs = require("fs");
const path = require("path");

// Remove stale Chromium singleton locks left behind when a container is recreated
const sessionDir = path.join(__dirname, ".wwebjs_auth", "session");
for (const lockFile of ["SingletonLock", "SingletonSocket", "SingletonCookie"]) {
	try {
		fs.rmSync(path.join(sessionDir, lockFile), { force: true });
	} catch (_) {}
}

const defaultChromePaths = [
	process.env.PUPPETEER_EXECUTABLE_PATH,
	"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
	"/Applications/Google Chrome copy.app/Contents/MacOS/Google Chrome",
	"/usr/bin/chromium",
	"/usr/bin/chromium-browser",
	"/usr/bin/google-chrome",
].filter(Boolean);
const executablePath = defaultChromePaths.find((p) => fs.existsSync(p));

const client = new Client({
	authStrategy: new LocalAuth(),
	authTimeoutMs: 120000,
	userAgent:
		"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
	puppeteer: {
		headless: true,
		timeout: 120000,
		protocolTimeout: 120000,
		...(executablePath ? { executablePath } : {}),
		args: [
			"--no-sandbox",
			"--disable-setuid-sandbox",
			"--disable-dev-shm-usage",
			"--disable-gpu",
			"--disable-extensions",
			"--disable-blink-features=AutomationControlled",
		],
	},
});

startInternalApi(client);

client.on("qr", (qr) => {
	qrcode.generate(qr, { small: true });
	console.log("📲 Scan QR untuk login...");
});

client.on("loading_screen", (percent, message) => {
	console.log(`⏳ Loading WhatsApp Web: ${percent}% - ${message}`);
});

client.on("authenticated", () => {
	console.log("🔐 Authenticated! Sedang sinkronisasi chat, mohon tunggu...");
});

client.on("auth_failure", (msg) => {
	console.error("❌ Autentikasi gagal:", msg);
});

client.on("disconnected", (reason) => {
	console.warn("⚠️ WhatsApp Web terputus:", reason);
});

client.on("ready", () => {
	console.log("✅ WhatsApp Web siap!");
	startScheduler(client);
	// console.log(startSchedulerEvery3Hours(client))
	// startSchedulerEvery3Hours(client)
	startScheduler.startSchedulerEvery3Hours(client);
});

client.on("message", async (message) => {
	if (message.body.startsWith("/reminder")) {
		handleCommand(message, client);
	}
});

client.initialize();
