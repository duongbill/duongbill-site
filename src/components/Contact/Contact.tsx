"use client";

import { useState, useEffect, useRef } from "react";
import { collectClientInfo } from "@/utils/visitorInfo";
import Link from "next/link";
import { useLanguage } from "@/context/LanguageContext";


const Contact = () => {
	const { t, lang } = useLanguage();

	const [form, setForm] = useState({
		name: "",
		email: "",
		message: "",
	});
	const [loading, setLoading] = useState(false);
	const [honeypot, setHoneypot] = useState("");
	const startedAt = useRef(0);
	useEffect(() => {
		startedAt.current = Date.now();
	}, []);
	const [copied, setCopied] = useState(false);
	const [notification, setNotification] = useState<{
		show: boolean;
		type: "success" | "error";
		message: string;
	}>({
		show: false,
		type: "success",
		message: "",
	});

	useEffect(() => {
		if (notification.show) {
			const timer = setTimeout(() => {
				setNotification((prev) => ({ ...prev, show: false }));
			}, 4000);
			return () => clearTimeout(timer);
		}
	}, [notification.show]);

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
	) => {
		const { name, value } = e.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const handleCopyEmail = () => {
		navigator.clipboard.writeText("duongbill.ba@gmail.com");
		setCopied(true);
		setTimeout(() => setCopied(false), 2000);
	};

	const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!form.message.trim()) {
			setNotification({
				show: true,
				type: "error",
				message: t("contact.messagePlaceholder"),
			});
			return;
		}

		setLoading(true);
		try {
			const payload = {
				name: form.name,
				email: form.email,
				message: form.message,
				website: honeypot,
				filledMs: Date.now() - startedAt.current,
				clientInfo: collectClientInfo(),
			};

			const response = await fetch("/api/contact", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			const data = await response.json();
			setLoading(false);

			if (response.ok) {
				setNotification({
					show: true,
					type: "success",
					message: t("contact.successMsg"),
				});
				setForm({ name: "", email: "", message: "" });
			} else {
				setNotification({
					show: true,
					type: "error",
					message: data.error || t("contact.errorMsg"),
				});
			}
		} catch {
			setLoading(false);
			setNotification({
				show: true,
				type: "error",
				message: t("contact.errorMsg"),
			});
		}
	};

	return (
		<section id="contact" className="section">
			<div className="container">
				<div className="mb-8">
					<p className="heroSubText">03 · {t("contact.getInTouch")}</p>
					<h2 className="heroHeadText">{t("contact.title")}</h2>
					<p className="text-[#b6ab9f] mt-3 max-w-2xl text-sm sm:text-base">
						{t("contact.subtitle")}
					</p>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
					{/* Contact Form */}
					<div className="lg:col-span-7 bg-[#18141c]/85 border border-white/10 p-6 sm:p-8 rounded-2xl flex flex-col justify-between gap-6">
						<form onSubmit={handleSubmit} className="relative flex flex-col gap-5">
							{/* honeypot: hidden from people, bots fill it */}
							<input
								type="text"
								name="website"
								tabIndex={-1}
								autoComplete="off"
								aria-hidden="true"
								value={honeypot}
								onChange={(e) => setHoneypot(e.target.value)}
								style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
							/>
							<div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
								<label className="flex flex-col gap-2">
									<span className="text-zinc-200 text-sm font-semibold">
										{t("contact.yourName")}{" "}
										<span className="text-xs text-zinc-500 font-normal">
											({t("contact.anonymousText")})
										</span>
									</span>
									<input
										type="text"
										name="name"
										value={form.name}
										onChange={handleChange}
										placeholder={t("contact.namePlaceholder")}
										className="bg-[#100d13] border border-white/10 py-3 px-4 placeholder:text-zinc-600 text-white rounded-xl outline-none focus:border-white/30 transition-colors text-sm"
									/>
								</label>

								<label className="flex flex-col gap-2">
									<span className="text-zinc-200 text-sm font-semibold">
										{t("contact.yourEmail")}
									</span>
									<input
										type="text"
										name="email"
										value={form.email}
										onChange={handleChange}
										placeholder={t("contact.emailPlaceholder")}
										className="bg-[#100d13] border border-white/10 py-3 px-4 placeholder:text-zinc-600 text-white rounded-xl outline-none focus:border-white/30 transition-colors text-sm"
									/>
								</label>
							</div>

							<label className="flex flex-col gap-2">
								<span className="text-zinc-200 text-sm font-semibold">
									{t("contact.yourMessage")}
								</span>
								<textarea
									rows={5}
									name="message"
									value={form.message}
									onChange={handleChange}
									placeholder={t("contact.messagePlaceholder")}
									className="bg-[#100d13] border border-white/10 py-3 px-4 placeholder:text-zinc-600 text-white rounded-xl outline-none focus:border-white/30 transition-colors text-sm resize-y"
								/>
							</label>

							<button
								type="submit"
								disabled={loading}
								className="bg-[#f6b95e] hover:bg-white disabled:opacity-50 py-3 px-7 w-fit text-[#1d1407] font-bold text-sm rounded-xl transition-colors"
							>
								{loading ? t("contact.sending") : t("contact.send")}
							</button>
						</form>

						{/* Compact Direct Contact Strip */}
						<div className="pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
							<div className="flex flex-wrap items-center gap-3">
								<button
									type="button"
									onClick={handleCopyEmail}
									className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-200 font-mono transition-colors"
								>
									duongbill.ba@gmail.com ·{" "}
									<span className="text-zinc-400">
										{copied ? t("about.copied") : t("about.copy")}
									</span>
								</button>
								<a
									href="tel:+84985082004"
									className="text-zinc-400 hover:text-white font-mono transition-colors"
								>
									+84 985 082 004
								</a>
							</div>
							<div className="flex items-center gap-3">
								<a
									href="/uploads/cv_nguyenhaiduong_BA_0985082004.pdf"
									target="_blank"
									rel="noopener noreferrer"
									className="text-zinc-300 hover:text-white underline underline-offset-4"
								>
									CV (PDF)
								</a>
								<a
									href="https://github.com/duongbill"
									target="_blank"
									rel="noopener noreferrer"
									className="text-zinc-300 hover:text-white underline underline-offset-4"
								>
									GitHub ↗
								</a>
								<a
									href="https://www.linkedin.com/in/duongbill/"
									target="_blank"
									rel="noopener noreferrer"
									className="text-zinc-300 hover:text-white underline underline-offset-4"
								>
									LinkedIn ↗
								</a>
							</div>
						</div>
					</div>

					{/* Warm intro card (replaces the old 3D globe: lighter + on-palette) */}
					<div className="lg:col-span-5 min-h-[340px] lg:min-h-[460px] rounded-2xl border border-[#f6b95e]/15 overflow-hidden relative flex flex-col items-center justify-center gap-5 p-8 text-center bg-[radial-gradient(circle_at_50%_30%,rgba(246,185,94,0.18),transparent_60%),linear-gradient(160deg,#1d171f,#120f14)]">
						<p className="text-5xl font-extrabold tracking-tight text-[#f7f1ea]">
							Duong<span className="text-[#f6b95e]">Bill</span>
						</p>
						<div>
							<p className="text-xl font-extrabold tracking-tight text-[#f7f1ea]">Nguyễn Hải Dương</p>
							<p className="mt-1 text-sm text-[#ffcf87]">{t("contact.availability")}</p>
						</div>
						<span className="inline-flex items-center gap-2 text-xs text-[#b6ab9f]">
							<span className="w-2 h-2 rounded-full bg-[#9db596] shadow-[0_0_0_4px_rgba(157,181,150,0.2)]" />
							duongbill.ba@gmail.com
						</span>
						<Link
							href="/"
							className="mt-1 inline-flex items-center gap-2 rounded-full border border-[#f6b95e]/40 px-5 py-2.5 text-sm font-semibold text-[#ffcf87] hover:bg-[#f6b95e] hover:text-[#1d1407] transition-colors"
						>
							{lang === "vi" ? "Ghé phòng 3D của mình →" : "Visit my 3D room →"}
						</Link>
					</div>
				</div>

				{/* Toast Notification */}
				{notification.show && (
					<div
						className={`fixed bottom-6 right-6 z-[9999] flex items-center gap-3 py-3.5 px-5 rounded-xl border shadow-2xl ${
							notification.type === "success"
								? "bg-[#18141c] border-emerald-500/40 text-emerald-300"
								: "bg-[#18141c] border-rose-500/40 text-rose-300"
						}`}
					>
						<span className="text-sm font-medium">{notification.message}</span>
						<button
							type="button"
							onClick={() =>
								setNotification((prev) => ({ ...prev, show: false }))
							}
							className="text-zinc-400 hover:text-white text-xs p-1"
						>
							✕
						</button>
					</div>
				)}
			</div>
		</section>
	);
};

export default Contact;
