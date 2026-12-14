export function getCountdown(target, now = Date.now()) {
  const total = Math.max(0, Math.floor((new Date(target).getTime() - now) / 1000));
  return {
    started: now >= new Date(target).getTime(),
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const icsEscape = value => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
const utcStamp = value => new Date(value).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

export function createCalendarEvent(config, now = new Date()) {
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nyra//Wedding Invitation//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT', 'UID:thirumaran-keerthana-20270211@nyra.invitation',
    `DTSTAMP:${utcStamp(now)}`, `DTSTART:${utcStamp(config.startsAt)}`, `DTEND:${utcStamp(config.endsAt)}`,
    `SUMMARY:${icsEscape(`${config.groom.name} & ${config.bride.name} — Wedding`)}`,
    `LOCATION:${icsEscape(`${config.venue.name}, ${config.venue.address}`)}`,
    `DESCRIPTION:${icsEscape(`Muhurtham: ${config.timeLabel}, Sri Lanka Standard Time (UTC+05:30). ${config.venue.mapsUrl}`)}`,
    'STATUS:CONFIRMED', 'END:VEVENT', 'END:VCALENDAR',
  ];
  // Fold by UTF-8 byte length as required by RFC 5545, including non-ASCII names.
  return lines.map(line => {
    const parts = []; let current = ''; let bytes = 0;
    for (const char of line) {
      const size = new TextEncoder().encode(char).length;
      if (bytes + size > 74) { parts.push(current); current = ' '; bytes = 1; }
      current += char; bytes += size;
    }
    parts.push(current); return parts.join('\r\n');
  }).join('\r\n') + '\r\n';
}
