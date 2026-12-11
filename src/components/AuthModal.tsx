"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { DEMO_ACCOUNT, firstName, useAuth } from "@/lib/auth";
import { useStore } from "@/lib/store";
import { GEORGIAN_CITIES, formatPhone, isEmail, isGeorgianPhone } from "@/lib/validation";
import { IconArrow, IconLock } from "./icons";
import { Overlay } from "./ui";

export type AuthMode = "login" | "register";

interface Props {
  mode: AuthMode | null;
  setMode: (m: AuthMode | null) => void;
}

type Errors = Partial<Record<"name" | "email" | "phone" | "city" | "address" | "password" | "form", string>>;

export function AuthModal({ mode, setMode }: Props) {
  const close = () => setMode(null);
  return (
    <Overlay open={mode !== null} onClose={close} label={mode === "register" ? "რეგისტრაცია" : "შესვლა"} narrow>
      {mode && (
        <div className="auth">
          <span className="eyebrow">ფეხსაცმლის სამყარო</span>
          <h2 className="auth-title">{mode === "login" ? "კეთილი იყოს თქვენი დაბრუნება" : "შექმენით ანგარიში"}</h2>
          <div className="tabs tabs-full auth-tabs">
            <button className={mode === "login" ? "on" : ""} onClick={() => setMode("login")}>
              შესვლა
            </button>
            <button className={mode === "register" ? "on" : ""} onClick={() => setMode("register")}>
              რეგისტრაცია
            </button>
          </div>
          {mode === "login" ? <LoginForm key="login" onDone={close} /> : <RegisterForm key="register" onDone={close} />}
          <p className="auth-note">
            <IconLock size={13} /> სადემონსტრაციო ანგარიში: მონაცემები მხოლოდ ამ ბრაუზერში ინახება.
          </p>
        </div>
      )}
    </Overlay>
  );
}

function LoginForm({ onDone }: { onDone: () => void }) {
  const { login, demoLogin } = useAuth();
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!isEmail(email)) next.email = "შეიყვანეთ სწორი ელ-ფოსტა";
    if (!password) next.password = "შეიყვანეთ პაროლი";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const res = await login(email, password);
    setBusy(false);
    if (!res.ok) return setErrors({ form: res.error });
    notify("მოგესალმებით!");
    onDone();
  };

  const quick = async () => {
    setBusy(true);
    await demoLogin();
    setBusy(false);
    notify("მოგესალმებით, ნინო!");
    onDone();
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label="ელ-ფოსტა" error={errors.email}>
        <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.ge" />
      </Field>
      <Field label="პაროლი" error={errors.password}>
        <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      {errors.form && <p className="form-error" role="alert">{errors.form}</p>}
      <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
        შესვლა <IconArrow size={16} />
      </button>
      <div className="or"><span>ან</span></div>
      <button className="btn btn-outline btn-lg" type="button" onClick={quick} disabled={busy}>
        სწრაფი სადემონსტრაციო შესვლა
      </button>
      <p className="auth-hint">
        სადემონსტრაციო ანგარიში: {DEMO_ACCOUNT.email} · პაროლი {DEMO_ACCOUNT.password}
      </p>
    </form>
  );
}

function RegisterForm({ onDone }: { onDone: () => void }) {
  const { register } = useAuth();
  const { notify } = useStore();
  const [f, setF] = useState({ name: "", email: "", phone: "", city: "თბილისი", address: "", password: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (v: string) => {
    setF((x) => ({ ...x, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (f.name.trim().split(/\s+/).length < 2) next.name = "მიუთითეთ სახელი და გვარი";
    if (!isEmail(f.email)) next.email = "შეიყვანეთ სწორი ელ-ფოსტა";
    if (!isGeorgianPhone(f.phone)) next.phone = "ნომერი უნდა იყოს 9-ნიშნა, მაგ. 5XX XX XX XX";
    if (!f.city) next.city = "აირჩიეთ ქალაქი";
    if (f.address.trim().length < 5) next.address = "მიუთითეთ ქუჩა და ნომერი";
    if (f.password.length < 8) next.password = "პაროლი უნდა შეიცავდეს მინიმუმ 8 სიმბოლოს";
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true);
    const res = await register(f);
    setBusy(false);
    if (!res.ok) return setErrors({ email: res.error });
    notify(`ანგარიში შეიქმნა. მოგესალმებით, ${firstName(f.name)}!`);
    onDone();
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      <Field label="სახელი და გვარი" error={errors.name}>
        <input autoComplete="name" value={f.name} onChange={(e) => set("name")(e.target.value)} placeholder="მაგ. ნინო ბერიძე" />
      </Field>
      <Field label="ელ-ფოსტა" error={errors.email}>
        <input type="email" autoComplete="email" value={f.email} onChange={(e) => set("email")(e.target.value)} placeholder="name@example.ge" />
      </Field>
      <Field label="ტელეფონის ნომერი" error={errors.phone}>
        <input
          type="tel"
          autoComplete="tel"
          inputMode="tel"
          value={f.phone}
          onChange={(e) => set("phone")(e.target.value)}
          onBlur={() => isGeorgianPhone(f.phone) && set("phone")(formatPhone(f.phone))}
          placeholder="+995 5XX XX XX XX"
        />
      </Field>
      <div className="form-row">
        <Field label="ქალაქი" error={errors.city}>
          <select className="select" value={f.city} onChange={(e) => set("city")(e.target.value)}>
            {GEORGIAN_CITIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="მისამართი" error={errors.address} grow>
          <input autoComplete="street-address" value={f.address} onChange={(e) => set("address")(e.target.value)} placeholder="ქუჩა, სახლი, ბინა" />
        </Field>
      </div>
      <Field label="პაროლი" error={errors.password} hint="მინიმუმ 8 სიმბოლო">
        <input type="password" autoComplete="new-password" value={f.password} onChange={(e) => set("password")(e.target.value)} />
      </Field>
      <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
        რეგისტრაცია <IconArrow size={16} />
      </button>
    </form>
  );
}

export function Field({
  label,
  error,
  hint,
  grow,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  grow?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`field ${error ? "has-error" : ""} ${grow ? "grow" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-error">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}
