const EventEmitter = require("events");
const fs = require("fs");
const path = require("path");
const pino = require("pino");
const qrcode = require("qrcode-terminal");
const startScheduler = require("./scheduler");
const { handleCommand } = require("./handlers/commands");
const { startInternalApi } = require("./internal-api");

const AUTH_DIR = path.join(__dirname, ".baileys_auth");
fs.mkdirSync(AUTH_DIR, { recursive: true });

function toBaileysJid(rawJid) {
	const str = String(rawJid || "").trim();
	if (str.endsWith("@s.whatsapp.net") || str.endsWith("@g.us")) return str;
	if (str.endsWith("@c.us")) {
		return str.replace("@c.us", "@s.whatsapp.net");
	}
	let digits = str.replace(/\D/g, "");
	if (digits.startsWith("0")) digits = "62" + digits.slice(1);
	if (digits.startsWith("8")) digits = "62" + digits;
	return `${digits}@s.whatsapp.net`;
}

class BaileysClientAdapter extends EventEmitter {
	constructor() {
		super();
		this.sock = null;
		this.isReady = false;
	}

	async sendMessage(to, text) {
		if (!this.sock || !this.isReady) {
			throw new Error("WhatsApp client belum siap");
		}
		const jid = toBaileysJid(to);
		return this.sock.sendMessage(jid, { text: String(text || "") });
	}
}

const client = new BaileysClientAdapter();
let schedulersStarted = false;

startInternalApi(client);

async function startBot() {
	// Baileys v7 is ESM, so load via dynamic import from CommonJS
	const baileys = await import("@whiskeysockets/baileys");
	const makeWASocket = baileys.default || baileys.makeWASocket;
	const {
		useMultiFileAuthState,
		DisconnectReason,
		fetchLatestBaileysVersion,
	} = baileys;

	const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
	let version;
	try {
		({ version } = await fetchLatestBaileysVersion());
	} catch (_) {
		// fallback to bundled default
	}

	const sock = makeWASocket({
		...(version ? { version } : {}),
		auth: state,
		logger: pino({ level: "silent" }),
		browser: ["Alma Care Bot", "Chrome", "131.0.0"],
		syncFullHistory: false,
	});

	client.sock = sock;

	sock.ev.on("creds.update", saveCreds);

	sock.ev.on("connection.update", (update) => {
		const { connection, lastDisconnect, qr } = update;

		if (qr) {
			qrcode.generate(qr, { small: true });
			console.log("📲 Scan QR untuk login WhatsApp...");
		}

		if (connection === "open") {
			client.isReady = true;
			console.log("✅ WhatsApp Web (Baileys) siap!");
			client.emit("ready");
			if (!schedulersStarted) {
				schedulersStarted = true;
				startScheduler(client);
				startScheduler.startSchedulerEvery3Hours(client);
			}
		}

		if (connection === "close") {
			client.isReady = false;
			client.emit("disconnected");
			const statusCode =
				lastDisconnect?.error?.output?.statusCode ??
				lastDisconnect?.error?.statusCode;
			const loggedOut = statusCode === DisconnectReason.loggedOut;

			console.warn(
				`⚠️ Koneksi WhatsApp terputus (code=${statusCode}, loggedOut=${loggedOut})`,
			);

			if (loggedOut) {
				console.warn(
					"🔐 Session logged out. Hapus isi .baileys_auth lalu scan QR ulang.",
				);
				return;
			}

			setTimeout(() => {
				startBot().catch((err) =>
					console.error("❌ Gagal reconnect:", err),
				);
			}, 3000);
		}
	});

	sock.ev.on("messages.upsert", ({ messages, type }) => {
		if (type !== "notify") return;
		for (const msg of messages) {
			if (!msg.message || msg.key.fromMe) continue;
			const body =
				msg.message.conversation ||
				msg.message.extendedTextMessage?.text ||
				"";
			if (!body.startsWith("/reminder")) continue;

			const from = (msg.key.remoteJid || "").replace(
				"@s.whatsapp.net",
				"@c.us",
			);
			handleCommand({ from, body }, client);
		}
	});
}

startBot().catch((err) => {
	console.error("❌ Fatal error starting Baileys bot:", err);
	process.exit(1);
});
