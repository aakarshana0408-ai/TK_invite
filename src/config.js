// All guest information and settings live here. Replace mapsUrl when confirmed.
export const wedding = {
  groom: {
    name: 'Thirumaran',
    parents: 'A. Gnanakrishnasamy & G. Radhadevi',
    address: 'Chulipuram East, Chulipuram',
  },
  bride: {
    name: 'Keerthana',
    parents: 'V. Thamilmaran & T. Sathiyaruby',
    address: 'Chulipuram East, Chulipuram',
  },
  openingNames: 'திரு & கீர்த்தி',
  dateLabel: '11ᵗʰ February 2027',
  dayLabel: '11',
  monthYearLabel: 'February 2027',
  weekday: 'Thursday',
  startsAt: '2027-02-11T08:30:00+05:30',
  endsAt: '2027-02-11T10:10:00+05:30',
  timeZone: 'Asia/Colombo',
  timeLabel: '8:30 AM – 10:10 AM',
  venue: {
    name: 'Seerani Mahal',
    address: 'Sandilipay, Jaffna, Sri Lanka',
    mapsUrl: 'https://google.com/maps?rlz=1C1RXQR_en-GBIN1217IN1217&gs_lcrp=EgZjaHJvbWUyBggAEEUYOTIKCAEQABiABBiiBDIHCAIQABjvBTIKCAMQABiABBiiBDIKCAQQABiABBiiBDIHCAUQABjvBdIBCDc0MzlqMGo3qAIAsAIA&um=1&ie=UTF-8&fb=1&gl=in&sa=X&geocode=Kec9h8_aU_46MccoTTMaLp8u&daddr=Sandilipay+40000,+Sri+Lanka',
    isVerified: true,
  },
  receptions: [
    { host: "At the groom’s residence", date: 'Friday, 12ᵗʰ February 2027', day: 12, time: 'Evening', address: 'Chulipuram East, Chulipuram' },
    { host: "At the bride’s residence", date: 'Saturday, 13ᵗʰ February 2027', day: 13, time: 'Evening', address: 'Chulipuram East, Chulipuram' },
  ],
  copy: {
    tagline: 'Together, a beautiful forever begins.',
    invitationIntro: 'With the blessings of our families,',
    invitation: 'we cordially invite you to celebrate the auspicious occasion of our wedding.',
    blessing: 'Your gracious presence and blessings will make our special day even more memorable.',
    closing: 'Two hearts, two families, one beautiful beginning.',
    farewell: 'We look forward to celebrating our special moments with you.',
    celebration: 'Our beautiful forever has begun. Thank you for your love and blessings.',
  },
  // Install the authorised track here. Missing audio leaves the invitation usable.
  music: { enabled: true, src: '/audio/wedding-music.mp3', label: 'Wedding instrumental' },
};

export const sections = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'invitation', label: 'The invitation' },
  { id: 'wedding', label: 'Our wedding' },
  { id: 'receptions', label: 'Receptions' },
  { id: 'save-the-date', label: 'Save the date' },
  { id: 'venue', label: 'The venue' },
  { id: 'with-love', label: 'With love' },
];
