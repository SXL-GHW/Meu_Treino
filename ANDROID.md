# Meu Treino para Android

## Estado desta etapa

Esta é a primeira etapa da conversão gradual do Meu Treino para Android, usando Capacitor 9.2.1. O aplicativo existente continua sendo a interface HTML, CSS e JavaScript, executada dentro de um contêiner Android com WebView. Esta etapa não é uma reescrita da interface em Kotlin.

O identificador Android reservado para o aplicativo é `com.sxlghw.meutreino`. Ele deve permanecer estável depois da primeira instalação pública.

## Requisitos de desenvolvimento

- Node.js 24 ou superior.
- Android Studio 2026.1.4 ou superior.
- Android SDK com uma plataforma API 26 ou superior.
- JDK 21 para a compilação Android.

## Preparar o projeto

```bash
npm install
npm run build:native-web
npx cap add android
npx cap sync android
npx cap open android
```

Para sincronizar alterações futuras da aplicação web:

```bash
npm run android:sync
```

Para gerar um APK de depuração local:

```bash
cd android
./gradlew assembleDebug
```

O APK de depuração fica em `android/app/build/outputs/apk/debug/app-debug.apk`.

## Build automatizado

O workflow `.github/workflows/build-android-debug.yml` gera o APK de depuração quando há alterações na branch `android-native-bootstrap`, ou quando acionado manualmente em GitHub Actions. Os arquivos são publicados como artefato por 14 dias.

O APK desta etapa é para testes. Ainda não é uma versão assinada para distribuição pela Play Store.

## Dados do PWA: atenção antes da migração

Os dados atuais do PWA ficam no armazenamento do navegador. O aplicativo Android instalado terá um armazenamento separado. Portanto, os dados existentes **não aparecem automaticamente** na primeira instalação nativa.

A exportação e a importação assistidas dos dados precisam ser implementadas e testadas antes de recomendar a migração definitiva. Até lá:

- mantenha o PWA atual instalado e funcionando;
- não limpe os dados do navegador nem desinstale o PWA;
- não considere uma instalação de teste como substituta da versão atual.

A preparação do pacote Android não modifica os arquivos originais do PWA. O script de build copia os arquivos para `www/` e desativa o registro do Service Worker somente nessa cópia nativa.
