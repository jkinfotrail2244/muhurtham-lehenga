import { useState } from "react";
import type { FormEvent } from "react";
import { Eye, EyeOff, Save, UserRound, Store, Globe, ShieldCheck } from "lucide-react";
import { useAdminSettings, saveAdminSettings, type AdminSettings } from "../services/settingsService";
import { notifyError, notifySuccess } from "../services/adminAlerts";

type Props = {
  onChangePassword?: (current: string, next: string) => Promise<void>;
  onPasswordChanged?: () => void;
};
function PasswordField({label,value,onChange,autoComplete}: {
  label:string;value:string;onChange:(v:string)=>void;autoComplete:string;
}) {
  const [visible,setVisible] = useState(false);
  return <label>{label}<span className="mc-password-field"><input required type={visible?"text":"password"} value={value}
    autoComplete={autoComplete} onChange={e=>onChange(e.target.value)} maxLength={128}/>
    <button type="button" aria-label={visible?"Hide "+label:"Show "+label} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={19}/>:<Eye size={19}/>}</button></span></label>;
}
export default function SettingsPage({onChangePassword,onPasswordChanged}: Props) {
  const settings = useAdminSettings();
  const [draft,setDraft] = useState(settings);
  const [current,setCurrent] = useState("");
  const [next,setNext] = useState("");
  const [confirm,setConfirm] = useState("");
  const [busy,setBusy] = useState(false);
  function field(key:keyof AdminSettings,label:string,type="text",required=false) {
    return <label>{label}<input type={type} required={required} value={draft[key]} onChange={e=>setDraft(prev=>({...prev,[key]:e.target.value}))}/></label>;
  }
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {saveAdminSettings(draft); await notifySuccess("Settings saved");} catch(e) {await notifyError(e);}
  }
  async function passwordSubmit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(busy || !onChangePassword) return;
    if(next !== confirm) {await notifyError("New passwords do not match."); return;}
    setBusy(true);
    try {
      await onChangePassword(current,next);
      setCurrent("");setNext("");setConfirm("");
      await notifySuccess("Password updated","Sign in again with your new development password.");
      onPasswordChanged?.();
    } catch(e) {await notifyError(e);} finally {setBusy(false);}
  }
  return <section className="mc-management"><header className="mc-management-heading"><div><h1>Settings</h1><p>Manage administrator and business configuration.</p></div></header>
    <form className="mc-settings-form" onSubmit={submit}>
      <section className="mc-management-panel mc-settings-section"><h2><UserRound size={23}/> Admin profile</h2><div className="mc-settings-grid">{field("adminName","Display name","text",true)}</div></section>
      <section className="mc-management-panel mc-settings-section"><h2><Store size={23}/> Business information</h2><div className="mc-settings-grid">
        {field("businessName","Business name","text",true)}{field("address","Showroom address")}{field("contactEmail","Contact email","email")}{field("telephone","Telephone","tel")}{field("timezone","Timezone (IANA)","text",true)}
      </div></section>
      <section className="mc-management-panel mc-settings-section"><h2><Globe size={23}/> Social media</h2><div className="mc-settings-grid">{field("instagram","Instagram URL","url")}{field("tiktok","TikTok URL","url")}{field("googleReviews","Google reviews URL","url")}</div></section>
      <p className="mc-settings-local-note">Settings are saved in this browser. Public contact details, social links and timezone require storefront integration.</p>
      <div className="mc-settings-footer"><button type="button" className="mc-management-secondary" onClick={()=>setDraft(settings)}>Discard changes</button><button type="submit" className="mc-primary-button"><Save size={17}/> Save settings</button></div>
    </form>
    <form className="mc-management-panel mc-settings-section mc-security-section" onSubmit={passwordSubmit}>
      <h2><ShieldCheck size={23}/> Security</h2>
      {onChangePassword ? <><p>Development account password. This change is local to this browser.</p>
        <div className="mc-settings-grid"><PasswordField label="Current password" value={current} onChange={setCurrent} autoComplete="current-password"/>
          <PasswordField label="New password" value={next} onChange={setNext} autoComplete="new-password"/>
          <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password"/></div>
        <p className="mc-settings-local-note">Use at least 12 characters. Updating your password signs you out.</p>
        <div className="mc-settings-footer"><button type="submit" className="mc-primary-button" disabled={busy}><ShieldCheck size={17}/>{busy?"Updating…":"Update password"}</button></div></>
        : <p>Password management requires a connected authentication provider.</p>}
    </form>
  </section>;
}
