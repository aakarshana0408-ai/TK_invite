import test from 'node:test';
import assert from 'node:assert/strict';
import { getCountdown, createCalendarEvent } from '../src/lib.js';
import { wedding } from '../src/config.js';

test('Muhurtham is 03:00 UTC and the supplied days and dates agree', () => {
  assert.equal(new Date(wedding.startsAt).toISOString(), '2027-02-11T03:00:00.000Z');
  assert.equal(new Date(wedding.endsAt).toISOString(), '2027-02-11T04:40:00.000Z');
  assert.equal(new Intl.DateTimeFormat('en', {weekday:'long',timeZone:wedding.timeZone}).format(new Date(wedding.startsAt)), wedding.weekday);
  assert.equal(new Date('2027-02-01T00:00:00Z').getUTCDay(), 1);
  assert.equal(new Date('2027-02-12T12:00:00+05:30').getUTCDay(), 5);
  assert.equal(new Date('2027-02-13T12:00:00+05:30').getUTCDay(), 6);
});

test('countdown is derived from absolute time and rolls over correctly', () => {
  const target = Date.parse(wedding.startsAt);
  assert.deepEqual(getCountdown(wedding.startsAt, target - 90061000), { started:false, days:1, hours:1, minutes:1, seconds:1 });
  assert.deepEqual(getCountdown(wedding.startsAt, target - 1000), { started:false, days:0, hours:0, minutes:0, seconds:1 });
  assert.deepEqual(getCountdown(wedding.startsAt, target), { started:true, days:0, hours:0, minutes:0, seconds:0 });
  assert.equal(getCountdown(wedding.startsAt, target + 10000).started, true);
});

test('calendar preserves the actual event time, location and RFC line folding', () => {
  const event = createCalendarEvent(wedding, new Date('2026-12-11T00:00:00Z'));
  const unfolded = event.replace(/\r\n /g,'');
  assert.match(unfolded, /DTSTART:20270211T030000Z/);
  assert.match(unfolded, /DTEND:20270211T044000Z/);
  assert.match(unfolded, /SUMMARY:Thirumaran & Keerthana — Wedding/);
  assert.match(unfolded, /LOCATION:Seerani Mahal\\, Sandilipay\\, Jaffna\\, Sri Lanka/);
  assert.ok(event.endsWith('END:VCALENDAR\r\n'));
  assert.ok(event.split('\r\n').every(line => Buffer.byteLength(line,'utf8') <= 75));
});
