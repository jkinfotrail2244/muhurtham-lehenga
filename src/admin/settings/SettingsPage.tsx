import { useState } from "react";
import type { FormEvent } from "react";
import { Save, UserRound, Store, Globe, ShieldCheck } from "lucide-react";
import { useAdminSettings, saveAdminSettings, type AdminSettings } from "../services/settingsService";

export default function SettingsPage() {
  const settings = useAdminSettings();
  const [draft, setDraft] = useState(settings);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function field(key: keyof AdminSettings, label: string, type = "text", required = false) {
    return <label>{label}<input type={type} required={required} value={draft[key]} onChange={e => {
      setDraft(previous => ({ ...previous, [key]: e.target.value }));
      setMessage(""); setError("");
    }} /></label>;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      saveAdminSettings(draft);
      setMessage("Settings saved."); setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save settings.");
      setMessage("");
    }
  }

  return (
    <section className="mc-management">
      <header className="mc-management-heading">
        <div><h1>Settings</h1><p>Manage administrator and business configuration.</p></div>
      </header>
      <p className="mc-management-note">Settings are saved locally. The administrator display name updates immediately in the dashboard. Public contact details, social links and timezone are not connected to storefront or appointment logic yet.</p>
      <form className="mc-settings-form" onSubmit={submit}>
        <section className="mc-management-panel mc-settings-section">
          <h2><UserRound size={23} /> Admin profile</h2>
          <div className="mc-settings-grid">{field("adminName", "Display name", "text", true)}</div>
        </section>
        <section className="mc-management-panel mc-settings-section">
          <h2><Store size={23} /> Business information</h2>
          <div className="mc-settings-grid">
            {field("businessName", "Business name", "text", true)}
            {field("address", "Showroom address")}
            {field("contactEmail", "Contact email", "email")}
            {field("telephone", "Telephone", "tel")}
            {field("timezone", "Timezone (IANA)", "text", true)}
          </div>
        </section>
        <section className="mc-management-panel mc-settings-section">
          <h2><Globe size={23} /> Social media</h2>
          <div className="mc-settings-grid">
            {field("instagram", "Instagram URL", "url")}
            {field("tiktok", "TikTok URL", "url")}
            {field("googleReviews", "Google reviews URL", "url")}
          </div>
        </section>
        <section className="mc-management-panel mc-settings-section">
          <h2><ShieldCheck size={23} /> Security</h2>
          <p>Password changes and session management require backend authentication. The current development login is unchanged.</p>
        </section>
        {message && <p className="mc-management-success" role="status">{message}</p>}
        {error && <p className="mc-management-error" role="alert">{error}</p>}
        <div className="mc-settings-footer">
          <button type="button" className="mc-management-secondary" onClick={() => { setDraft(settings); setMessage(""); setError(""); }}>Discard changes</button>
          <button type="submit" className="mc-primary-button"><Save size={17} /> Save settings</button>
        </div>
      </form>
    </section>
  );
}
