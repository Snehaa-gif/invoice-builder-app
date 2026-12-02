import Field from "./Field.jsx";
import Section from "./Section.jsx";

/** Name, email, phone and address for the business (Bill from) or the client (Bill to) */
function PartyForm({ title, icon, party, onChange, namePlaceholder }) {
  const update = (field) => (event) => onChange({ ...party, [field]: event.target.value });

  return (
    <Section title={title} icon={icon}>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Name *" value={party.name} onChange={update("name")} placeholder={namePlaceholder} className="sm:col-span-2" />
        <Field label="Email" type="email" value={party.email} onChange={update("email")} placeholder="name@example.com" />
        <Field label="Phone" type="tel" value={party.phone} onChange={update("phone")} placeholder="+91 98765 43210" />
        <Field
          label="Address"
          as="textarea"
          rows={2}
          value={party.address}
          onChange={update("address")}
          placeholder="Street, city, PIN"
          className="sm:col-span-2"
        />
      </div>
    </Section>
  );
}

export default PartyForm;
