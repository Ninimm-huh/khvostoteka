import Link from "next/link";
import { Phone, MapPin, Clock, Mail } from "lucide-react";
import { safeExternalUrl } from "@/lib/presentation";

export default function ShelterContacts({ shelter, compact = false }) {
  if (!shelter) return <p>Контакты приюта уточняются.</p>;
  return (
    <div className="contact-details">
      <h3>Приют «{shelter.name}»</h3>
      <p className="muted">Чебоксары · муниципальный приют</p>
      {!compact && (
        <>
          <p>
            <MapPin size={18} />
            {shelter.address}
          </p>
          <p>
            <Clock size={18} />
            {shelter.workingHours}
          </p>
        </>
      )}
      {shelter.phone && (
        <a href={`tel:${shelter.phone.replace(/[^+\d]/g, "")}`}>
          <Phone size={18} />
          {shelter.phone}
        </a>
      )}
      {shelter.email && (
        <a href={`mailto:${shelter.email}`}>
          <Mail size={18} />
          {shelter.email}
        </a>
      )}
      {safeExternalUrl(shelter.vkUrl) && (
        <a href={safeExternalUrl(shelter.vkUrl)} target="_blank" rel="noreferrer">
          Написать приюту во ВКонтакте
        </a>
      )}
      <p className="small muted">
        Перед поездкой согласуйте время встречи с сотрудниками.
      </p>
      {!compact && <Link href="/adopt">Как подготовиться к знакомству</Link>}
    </div>
  );
}
