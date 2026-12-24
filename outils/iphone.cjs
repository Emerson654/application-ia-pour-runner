/*
 * Installe l'app sur un iPhone, par câble ou en Wi-Fi, comme le fait le Finder : sans passer par les outils d'Xcode,
 * donc aussi sur un iPhone plus récent que lui. Réutilise le protocole déjà fourni par @expo/cli.
 *   node outils/iphone.cjs lister                -> udid|nom|version|liaison, un par ligne
 *   node outils/iphone.cjs installer <udid> <app>
 */
const path = require('path'), expo = path.dirname(require.resolve('expo/package.json', { paths: [path.join(__dirname, '..')] }));
const base = path.join(path.dirname(require.resolve('@expo/cli/package.json', { paths: [expo] })), 'build/src/run/ios/appleDevice');
const { UsbmuxdClient } = require(base + '/client/UsbmuxdClient'), { LockdowndClient } = require(base + '/client/LockdowndClient'), { ClientManager } = require(base + '/ClientManager');
const ID = 'fr.foulee.coachrun';
async function lister() {
  const c = new UsbmuxdClient(UsbmuxdClient.connectUsbmuxdSocket()), tous = await c.getDevices(); c.socket.end();
  // Le même iPhone peut apparaître deux fois : le câble passe avant le Wi-Fi.
  const l = tous.filter(d => d.Properties.ConnectionType === 'USB' || !tous.some(x => x.Properties.ConnectionType === 'USB' && x.Properties.SerialNumber === d.Properties.SerialNumber));
  for (const d of l) try { const s = await new UsbmuxdClient(UsbmuxdClient.connectUsbmuxdSocket()).connect(d, 62078), v = await new LockdowndClient(s).getAllValues(); s.end(); if (/iPhone/.test(v.DeviceClass ?? v.ProductType ?? v.ProductName ?? '')) console.log([d.Properties.SerialNumber, String(v.DeviceName ?? 'iPhone').replace(/\|/g, ' '), v.ProductVersion ?? '?', d.Properties.ConnectionType === 'USB' ? 'câble' : 'Wi-Fi'].join('|')); } catch (e) { console.error('ERREUR ' + (e?.message ?? e)); }
}
async function installer(udid, app) {
  const m = await ClientManager.create(udid);
  try {
    const afc = await m.getAFCClient(), dest = 'PublicStaging/' + path.basename(app); try { await afc.getFileInfo('PublicStaging'); } catch { await afc.makeDirectory('PublicStaging'); }
    console.log('   Copie sur l’iPhone…'); await afc.uploadDirectory(app, dest);
    const p = await m.getInstallationProxyClient(); let dern = -25;
    await p.installApp(dest, ID, { ApplicationsType: 'Any', CFBundleIdentifier: ID, PackageType: 'Developer' }, x => { if (x.progress >= dern + 25) { dern = x.progress; console.log(`   Installation ${x.progress} %`); } });
    if (!(await p.lookupApp([ID]))?.[ID]) throw new Error('L’iPhone ne confirme pas l’installation.');
  } finally { m.end(); }
}
process.on('uncaughtException', e => { console.error('ERREUR ' + (e?.message ?? e)); process.exit(1); });
const [, , action, udid, app] = process.argv;
(action === 'lister' ? lister() : action === 'installer' && udid && app ? installer(udid, path.resolve(app)) : Promise.reject(new Error('Usage : lister | installer <udid> <app>'))).then(() => process.exit(0), e => { console.error('ERREUR ' + (e?.message ?? e)); process.exit(1); });
setTimeout(() => { console.error('ERREUR L’iPhone ne répond pas (délai dépassé).'); process.exit(1); }, 240000);
