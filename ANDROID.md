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

## Extensão Meu Treino Watch

O repositório também contém o módulo nativo Wear OS em `wear/`, conectado ao app Android pelo Wearable Data Layer. O workflow gera dois APKs de depuração, assinados com a mesma chave de debug para que os dispositivos possam trocar dados. A chave fica preservada no cache do GitHub Actions da branch de testes para que compilações sucessivas mantenham a mesma assinatura; o versionCode é incrementado automaticamente a cada execução:

- `app-debug.apk`: instalar no celular Android.
- `wear-debug.apk`: instalar no Galaxy Watch Ultra.

Instale os dois APKs da mesma execução. O relógio recebe a programação e a sessão ativa; os comandos do relógio (iniciar treino/atividade, concluir série, avançar exercício, concluir ou descartar) são sincronizados com o celular. O cronômetro do relógio usa timestamps locais e o descanso dispara vibração no pulso. Comandos feitos sem conexão ficam na fila da Data Layer e são entregues ao celular quando a sincronização voltar.

O app Android do celular também pode registrar atividades monitoradas por GPS (corrida, caminhada, ciclismo, trilha e patins). O registro usa um serviço de localização em primeiro plano, com notificação persistente, para continuar quando a tela é bloqueada. A permissão de localização precisa é solicitada no início da atividade; não é solicitada permissão permanente de localização em segundo plano. O percurso é salvo junto ao registro da atividade. A captura de GPS diretamente no Wear OS e a integração com frequência cardíaca/Samsung Health continuam em etapas futuras.

## Instalação manual no Galaxy Watch Ultra (versão de testes)

O workflow gera dois APKs no mesmo artefato:

- `app-debug.apk`: aplicativo para o celular.
- `wear-debug.apk`: extensão Wear OS para o relógio.

Os dois APKs são assinados pela mesma chave de depuração do mesmo build. Para testar, instale o APK do celular no telefone e o APK Wear no relógio. Não use APKs de execuções diferentes, pois as assinaturas de depuração podem mudar.

### Preparar o relógio

1. No Galaxy Watch, abra **Configurações → Sobre o relógio → Informações do software**.
2. Toque sete vezes em **Versão do software** para habilitar as opções do desenvolvedor.
3. Volte às configurações, entre em **Opções do desenvolvedor** e habilite **Depuração ADB** e **Depuração sem fio**.
4. Anote o endereço IP, a porta de pareamento, a porta ADB e o código de pareamento exibidos no relógio.

### Instalar usando ADB

Com Android Platform Tools instaladas em um computador e os dois APKs baixados:

```bash
adb pair IP_DO_RELOGIO:PORTA_DE_PAREAMENTO
adb connect IP_DO_RELOGIO:PORTA_ADB
adb devices -l
adb -s SERIAL_DO_CELULAR install -r app-debug.apk
adb -s IP_DO_RELOGIO:PORTA_ADB install -r wear-debug.apk
```

O primeiro APK deve ser instalado no celular e o segundo no relógio. O comando `adb devices -l` mostra os seriais disponíveis; use o serial USB ou Wi-Fi exibido para o celular no lugar de `SERIAL_DO_CELULAR` e o serial `IP:PORTA` do relógio para instalar o APK Wear OS. Execute os comandos separadamente e confira a mensagem `Success` após cada instalação.

Na primeira tentativa, vamos conferir juntos os seriais exibidos pelo ADB e instalar um APK por vez. A depuração sem fio pode exigir que o computador e o relógio estejam na mesma rede Wi-Fi.

Depois, abra o Meu Treino no celular e o Meu Treino Watch no relógio. Em **Perfil e ajustes → Meu Treino Watch**, toque em **Verificar** para confirmar a conexão.

### Limitações desta primeira versão

- O APK é de depuração; ainda não é a versão de publicação.
- O relógio controla sessões e séries, cronômetro e descanso. A confirmação final de atividade livre é concluída no celular para preservar a estimativa de distância/calorias e os campos específicos.
- A captura de GPS é feita pelo celular Android nesta etapa; o Watch ainda não registra percursos por conta própria.
- Frequência cardíaca e Samsung Health ainda não estão integrados.
- Não desinstale o PWA nem limpe seus dados enquanto validamos a migração para Android.

## Build automatizado

O workflow `.github/workflows/build-android-debug.yml` gera os APKs de depuração do celular e do relógio quando há alterações nos arquivos da aplicação ou do módulo Wear na branch `android-native-bootstrap`, ou quando acionado manualmente em GitHub Actions. Antes de compilar, aplica os ícones oficiais, o ícone adaptativo monocromático e as telas de abertura do Meu Treino. O Capacitor SystemBars também é configurado para disponibilizar as áreas seguras CSS no Android. O bundle nativo acrescenta o recuo superior correspondente dentro do cabeçalho fixo, preservando o espaço de conteúdo original; essa alteração é feita somente em `www/styles.css` e não muda o PWA. O APK e o projeto Android são publicados como artefatos por 14 dias.

O APK desta etapa é para testes. Ainda não é uma versão assinada para distribuição pela Play Store.

## Migração dos dados do PWA para Android

O aplicativo já possui funções de backup local, que podem ser usadas para transferir os dados atuais do PWA:

1. No PWA atual, abra **Perfil e ajustes** e localize a seção **Backup local**.
2. Toque em **Exportar backup**. No APK Android, o arquivo JSON será salvo em **Downloads/Meu Treino**; no PWA, o navegador poderá usar a pasta de downloads configurada nele.
3. Instale o APK de teste sem desinstalar o PWA.
4. No aplicativo Android, abra **Perfil e ajustes** → **Importar backup** e selecione o JSON exportado.
5. Confirme a importação. O aplicativo recarregará com os dados importados.

O formato usado é identificado como `application: meu-treino`, `schemaVersion: 1`; os valores armazenados no `localStorage` são preservados como strings JSON. O backup exclui intencionalmente as configurações privadas da integração do Google Drive (conta, OAuth e chave de criptografia), que deverão ser configuradas separadamente quando essa integração for retomada.

A aplicação usa IndexedDB para guardar uma chave criptográfica da integração do Google Drive. Esse dado técnico não é necessário para a migração local de treinos, histórico, dieta, perfil e progresso.

**Cuidados importantes:**
- Não limpe os dados do navegador nem desinstale o PWA atual antes de conferir a migração.
- Faça a importação no APK de teste e confira treinos, favoritos, histórico, peso, medidas, atividades, dieta e configurações.
- A importação substitui os dados locais do aplicativo de destino. Faça-a em uma instalação nativa nova ou exporte previamente os dados que já existam nela.
- O PWA e o aplicativo Android usam armazenamentos separados; a transferência é feita pelo arquivo JSON, não automaticamente.

A preparação do pacote Android não modifica os arquivos originais do PWA. O script de build copia os arquivos para `www/` e desativa o registro do Service Worker somente nessa cópia nativa.
