import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const manifestPath = resolve('android/app/src/main/AndroidManifest.xml');
let xml = readFileSync(manifestPath, 'utf8');
const activity = /<activity\b([^>]*android:name="[^"]*MainActivity"[^>]*)>/;
if (!activity.test(xml)) throw new Error('Could not find the Capacitor MainActivity in AndroidManifest.xml');
xml = xml.replace(activity, (full, attrs) => {
  if (/android:screenOrientation=/.test(attrs)) return full;
  return '<activity' + attrs + ' android:screenOrientation="landscape">';
});
writeFileSync(manifestPath, xml);
console.log('Configured PaceCity for landscape Android orientation.');
