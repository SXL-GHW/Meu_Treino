import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const android = resolve(root, 'android');
const wearSource = resolve(root, 'wear');
const nativeSource = resolve(root, 'native/android/app/src/main/java/com/sxlghw/meutreino');
const wearTarget = resolve(android, 'wear');
const javaTarget = resolve(android, 'app/src/main/java/com/sxlghw/meutreino');

for (const required of [resolve(android, 'settings.gradle'), resolve(android, 'build.gradle'), resolve(android, 'app/build.gradle'), resolve(android, 'app/src/main/AndroidManifest.xml')]) {
  if (!existsSync(required)) throw new Error(`Projeto Android gerado incompleto: ${required}`);
}
for (const required of ['build.gradle', 'src/main/AndroidManifest.xml', 'src/main/java/com/sxlghw/meutreino/wear/MainActivity.kt']) {
  if (!existsSync(resolve(wearSource, required))) throw new Error(`Fonte Wear OS ausente: wear/${required}`);
}
for (const file of ['MainActivity.java', 'WearNativeBridge.java', 'WearCommandInbox.java', 'WearCommandListenerService.java', 'LocationTrackingService.java', 'HydrationReminderReceiver.java']) {
  if (!existsSync(resolve(nativeSource, file))) throw new Error(`Integração nativa ausente: native/android/app/src/main/java/com/sxlghw/meutreino/${file}`);
}

cpSync(wearSource, wearTarget, { recursive: true });
// A miniatura do Tile deve permanecer em drawable (não em drawable-nodpi, que é limpa abaixo).
const tilePreview = resolve(wearTarget, 'src/main/res/drawable/tile_daily_goals_preview.png');
const wearManifest = readFileSync(resolve(wearTarget, 'src/main/AndroidManifest.xml'), 'utf8');
if (!existsSync(tilePreview) || !wearManifest.includes('androidx.wear.tiles.PREVIEW') ||
    !wearManifest.includes('@drawable/tile_daily_goals_preview')) {
  throw new Error('Prévia do bloco Metas diárias ausente ou sem metadados no módulo Wear OS.');
}
// Os guias visuais e as imagens dos exercícios ficam somente no app do celular.
const watchDrawables = resolve(wearTarget, 'src/main/res/drawable-nodpi');
rmSync(watchDrawables, { recursive: true, force: true });
mkdirSync(watchDrawables, { recursive: true });

// O ícone copiado é um fallback; PrepareAndroidIcons.java aplica a marca monocromática específica do Wear OS.
const watchIconBase64 = resolve(wearTarget, 'icons/ic_launcher.png.b64');
if (!existsSync(watchIconBase64)) throw new Error('Ícone oficial do Meu Treino ausente em wear/icons/.');
const watchIconDir = resolve(wearTarget, 'src/main/res/mipmap-nodpi');
mkdirSync(watchIconDir, { recursive: true });
const watchIconBytes = Buffer.from(readFileSync(watchIconBase64, 'utf8').trim(), 'base64');
if (watchIconBytes.length < 1024) throw new Error('Ícone do Watch inválido ou incompleto.');
writeFileSync(resolve(watchIconDir, 'ic_launcher.png'), watchIconBytes);
writeFileSync(resolve(watchIconDir, 'ic_launcher_round.png'), watchIconBytes);

const packageConfig = JSON.parse(readFileSync(resolve(root, 'package.json'), 'utf8'));
const versionName = String(packageConfig.version || '2.0.0-alpha.1');
const versionCode = Number.parseInt(process.env.ANDROID_VERSION_CODE || '2', 10);
if (!Number.isSafeInteger(versionCode) || versionCode < 2) {
  throw new Error('ANDROID_VERSION_CODE deve ser um inteiro maior que 1.');
}
function applyAndroidVersion(filePath) {
  let gradle = readFileSync(filePath, 'utf8');
  const codeMatches = gradle.match(/versionCode\s+\d+/g) || [];
  const nameMatches = gradle.match(/versionName\s+"[^"]+"/g) || [];
  if (codeMatches.length !== 1 || nameMatches.length !== 1) {
    throw new Error(`Configuração de versão inesperada em ${filePath}; build cancelado.`);
  }
  gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
  gradle = gradle.replace(/versionName\s+"[^"]+"/, `versionName "${versionName}"`);
  writeFileSync(filePath, gradle, 'utf8');
}
applyAndroidVersion(resolve(android, 'app/build.gradle'));
applyAndroidVersion(resolve(wearTarget, 'build.gradle'));
mkdirSync(javaTarget, { recursive: true });
for (const file of ['MainActivity.java', 'WearNativeBridge.java', 'WearCommandInbox.java', 'WearCommandListenerService.java', 'LocationTrackingService.java', 'HydrationReminderReceiver.java']) {
  cpSync(resolve(nativeSource, file), resolve(javaTarget, file));
}

const settingsPath = resolve(android, 'settings.gradle');
let settings = readFileSync(settingsPath, 'utf8');
if (!settings.includes("include ':wear'")) settings += "\ninclude ':wear'\n";
writeFileSync(settingsPath, settings, 'utf8');

const rootGradlePath = resolve(android, 'build.gradle');
let rootGradle = readFileSync(rootGradlePath, 'utf8');
const composePluginClasspath = "classpath 'org.jetbrains.kotlin.plugin.compose:org.jetbrains.kotlin.plugin.compose.gradle.plugin:2.4.10'";
if (!rootGradle.includes(composePluginClasspath)) {
  const marker = "classpath 'com.android.tools.build:gradle:9.4.1'";
  if (!rootGradle.includes(marker)) throw new Error('Versão do Android Gradle Plugin não reconhecida; não foi alterado o build.');
  rootGradle = rootGradle.replace(marker, marker + "\n        " + composePluginClasspath);
}
writeFileSync(rootGradlePath, rootGradle, 'utf8');

const appGradlePath = resolve(android, 'app/build.gradle');
let appGradle = readFileSync(appGradlePath, 'utf8');
const wearableDependency = 'implementation "com.google.android.gms:play-services-wearable:20.0.1"';
if (!appGradle.includes(wearableDependency)) {
  const marker = "implementation project(':capacitor-android')";
  if (!appGradle.includes(marker)) throw new Error('Dependência capacitor-android não encontrada no app/build.gradle.');
  appGradle = appGradle.replace(marker, marker + "\n    " + wearableDependency);
}
writeFileSync(appGradlePath, appGradle, 'utf8');

const manifestPath = resolve(android, 'app/src/main/AndroidManifest.xml');
let manifest = readFileSync(manifestPath, 'utf8');
const gpsPermissions = [
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_LOCATION',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.ACTIVITY_RECOGNITION',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.RECEIVE_BOOT_COMPLETED',
];
for (const permission of gpsPermissions) {
  if (!manifest.includes(`android:name="${permission}"`)) {
    manifest = manifest.replace('<application', `    <uses-permission android:name="${permission}" />\n    <application`);
  }
}
if (!manifest.includes('android:name=".LocationTrackingService"')) {
  const gpsService = `
        <service
            android:name=".LocationTrackingService"
            android:exported="false"
            android:foregroundServiceType="location"
            android:stopWithTask="false" />
`;
  manifest = manifest.replace('</application>', gpsService + '    </application>');
}

if (!manifest.includes('android:name=".HydrationReminderReceiver"')) {
  const hydrationReceiver = `
        <receiver
            android:name=".HydrationReminderReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
            </intent-filter>
        </receiver>
`;
  manifest = manifest.replace('</application>', hydrationReceiver + '    </application>');
}

if (!manifest.includes('WearCommandListenerService')) {
  const service = `
        <service
            android:name=".WearCommandListenerService"
            android:exported="true">
            <intent-filter>
                <action android:name="com.google.android.gms.wearable.DATA_CHANGED" />
                <data android:scheme="wear" android:host="*" android:pathPrefix="/meutreino/" />
            </intent-filter>
        </service>
`;
  manifest = manifest.replace('</application>', service + '    </application>');
}
writeFileSync(manifestPath, manifest, 'utf8');

console.log('Módulo Meu Treino Watch adicionado em :wear.');
console.log('Data Layer configurada no celular e no relógio.');
console.log('Os dois APKs usam o mesmo applicationId e a mesma assinatura de depuração.');
