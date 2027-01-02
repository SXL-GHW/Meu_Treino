# Meu Treino — Status de desenvolvimento

> Documento de continuidade técnica. Atualizar ao concluir cada build e sempre que houver mudança de branch, workflow, assinatura ou processo de entrega.
> Última revisão deste registro: 2027-01-02.

## 1. Fonte oficial do projeto

- Repositório: https://github.com/SXL-GHW/Meu_Treino
- Branch oficial de desenvolvimento: `patch/stability-session-restart-2026-12-31`
- Branch `main`: **não usar para desenvolvimento nem para publicar correções deste ciclo**.
- Último commit de código/build confirmado quando este status foi preparado (Build 160):
  `67712bf4de3fd3352dac0f3605a5ed4641bc1e84`
- Último commit confirmado na branch antes da criação deste documento: o mesmo SHA acima.
- Este documento está na raiz do repositório: `DEVELOPMENT_STATUS.md`.

**Regra de retomada:** sempre consultar o HEAD atual da branch diretamente no GitHub antes de editar qualquer arquivo. Não assumir que o SHA registrado aqui ainda é o HEAD, pois pode ter ocorrido uma nova atualização depois desta revisão.

## 2. Situação das builds

### Build 160 — última build com APKs confirmados

- Run: [GitHub Actions #160](https://github.com/SXL-GHW/Meu_Treino/actions/runs/53216499811)
- Run ID: `53216499811`
- Commit: `67712bf4de3fd3352dac0f3605a5ed4641bc1e84`
- Resultado: **success**
- Artefato: `meu-treino-android-debug`
- Artifact ID: `18432795380`
- Digest SHA-256 do artefato ZIP: `ac17a5d54307263d7f13cda22535a92270d2ca5417013329aa09bc5a31bd33ee`

Arquivos extraídos e conferidos na sessão da Build 160:

- `Meu-Treino-Android-Build160.apk`
  - SHA-256: `3ad4010056503b47485bbd502db6c80c70e97744ea9fd2e83ae814b3cc31c9f2`
- `Meu-Treino-Watch-Build160.apk`
  - SHA-256: `996b83301140821d5ed32e5b5975b68fe6b2162133a20216920d61ee952d2d43`
- `Meu-Treino-Android-Studio-Build160.zip`
  - SHA-256: `299159cc1335863691a8ff84af35f8c9615b4ef06e23ff795a78f96cb17e2825`

Os arquivos acima foram validados como APKs/ZIPs e gerados pelo workflow. Isso não equivale a teste físico em celular ou relógio.

### Build 159 — cancelada, não tratar como build entregue

- Run: [GitHub Actions #159](https://github.com/SXL-GHW/Meu_Treino/actions/runs/53216433311)
- Run ID: `53216433311`
- Commit: `dafc20e2e8695f3f6b8704711ec6bfa4bcf8fa75`
- Resultado: `cancelled`
- As etapas de preparação e validação JavaScript passaram. A etapa Gradle `Build debug APK` foi cancelada; validação dos APKs, empacotamento e upload foram ignorados.
- A execução 160 começou enquanto a 159 ainda estava em andamento. O workflow usa concorrência por branch com `cancel-in-progress: true`, o que explica o cancelamento.

### Build 161 — alterações preparadas nesta retomada

- HEAD anterior à implementação: `54376f45b9a9d7e72d69d813c211f47b488da84b` (commit documental sobre a Build 160; nenhum código alterado desde a Build 160).
- Ajustes recuperados da conversa:
  1. Remover os textos explicativos da área principal de Metas diárias e mantê-los no modal **Editar metas**.
  2. No Watch, separar a entrada **Atividades** da lista de atividades: tela inicial no padrão visual do treino, botão **Iniciar atividades**, tela seguinte com a lista; selecionar uma atividade inicia o contador e mostra as ações de concluir/descartar.
  3. Redesenhar o Tile de metas para melhorar leitura e uso da área circular.
- Comparação com o código: a tela de seleção de atividades já existia, mas estava diretamente na segunda página do pager, sem uma tela inicial de Atividades. O contador e as ações de concluir/descartar já existiam e foram preservados. O Tile já tinha barras horizontais; a alteração melhora hierarquia, largura, espessura e leitura dos valores/percentuais.
- As alterações foram preparadas para `app.js`, `wear/.../MainActivity.kt` e `wear/.../DailyGoalsTileService.kt`. A compilação/validação ainda depende da execução do Actions.
### Resultado confirmado da Build 161

- Run: [GitHub Actions #161](https://github.com/SXL-GHW/Meu_Treino/actions/runs/53261921614)
- Run ID: `53261921614`
- Commit de código: `583ab0be6e04a4ade21660ca07d29ec7cd177796`
- Resultado: **success**
- Artifact: `meu-treino-android-debug`
- Artifact ID: `18451377308`
- Digest SHA-256 do artefato ZIP: `57b56f6b891ad51d09749259cec1b6139a711385acd47726882b4f500b0ddad1`
- Application ID dos dois APKs: `com.sxlghw.meutreino`
- versionCode: `161` nos dois APKs
- versionName: `2.0.0-alpha.1`
- Certificado SHA-256 dos dois APKs (igual ao histórico): `ff4769dbd777448b4087d721fbc74efece8dc4808d9acbf3e4e855f534c35fed`
- Build Gradle: **BUILD SUCCESSFUL**
- Validações: sintaxe JS, build Android/Wear, package/version, certificado histórico idêntico, ausência de imagens dos guias de exercícios no APK Watch e empacotamento do projeto Android Studio — todas passaram.
- Arquivos extraídos do artefato e conferidos como ZIP/APKs:
  - Android: `Meu-Treino-Android-Build161.apk`, 14,649,327 bytes; SHA-256 `979c900fa524f5cb3ebde615eafb0895bf74987a7324ff660aa8df485c6360ed`.
  - Watch: `Meu-Treino-Watch-Build161.apk`, 47,123,059 bytes; SHA-256 `3301acf7e5cb4630bf24e33a15a9a78db4b69814cbb4b5abcd71924fc78c4b8b`.
  - Android Studio: `Meu-Treino-Android-Studio-Build161.zip`, 98,432,020 bytes; SHA-256 `ceef9fe14bfe1182db598271b745db410bfd7ae12ed1fc5a71261d7a07849608`.
- O ZIP do projeto Android Studio passou em `unzip -t`, sem erros.
- Não foi realizado teste físico em celular/relógio nesta execução; a validação é de compilação, integridade, metadados e assinatura.

## 3. Workflow de compilação

Arquivo: `.github/workflows/build-android-debug.yml`

Nome do workflow: `Build Android debug APK`

Link: https://github.com/SXL-GHW/Meu_Treino/blob/patch/stability-session-restart-2026-12-31/.github/workflows/build-android-debug.yml

Características confirmadas:

- GitHub Actions em runner `ubuntu-latest`.
- Node.js 24.
- Java 21 (Temurin).
- Android SDK; inclui plataformas Android 37.0/37.2 e build-tools 37.0.0.
- Instala dependências com `npm install --no-audit --no-fund --no-progress`.
- Executa verificações de sintaxe JavaScript.
- Executa `npm run build:native-web`.
- Adiciona e sincroniza Capacitor Android.
- Executa `node scripts/prepare-android-wear.mjs`.
- Aplica a identidade visual Android com `scripts/PrepareAndroidIcons.java`.
- Compila com `./gradlew --no-daemon assembleDebug`.
- Valida application ID, versionCode, certificados iguais entre Android e Watch e compatibilidade com o certificado histórico.
- Confere que imagens de guias de exercícios não sejam incluídas no APK do Watch.
- Empacota projeto Android Studio e publica APKs + ZIP como artefato `meu-treino-android-debug`.

### Como o workflow é disparado

Dispara automaticamente em push na branch quando o push altera pelo menos um dos caminhos definidos em `on.push.paths`. A branch `patch/**` está incluída.

Também permite execução manual por `workflow_dispatch`.

**Atenção:** `DEVELOPMENT_STATUS.md` não consta em `on.push.paths`. Logo, criar/atualizar somente este documento **não** inicia uma compilação automaticamente. Para gerar APK sem uma mudança de código, usar a execução manual do workflow escolhendo a branch correta. Não criar alteração artificial no código só para disparar build.

### Concorrência

O workflow contém:

```yaml
concurrency:
  group: android-debug-${{ github.ref }}
  cancel-in-progress: true
```

Isso cancela uma execução anterior da mesma branch quando uma nova execução entra na mesma fila. Por isso:

1. Agrupar os ajustes relacionados em um commit consolidado.
2. Não publicar commits adicionais enquanto a compilação estiver em andamento, salvo quando for necessário corrigir uma falha.
3. Acompanhar a execução do commit exato até terminar.
4. Se houver nova correção, esperar ou cancelar conscientemente a execução anterior e depois conferir a execução mais recente.

## 4. Identidade dos APKs e assinatura

- Application ID esperado nos dois APKs: `com.sxlghw.meutreino`.
- O versionCode é definido pelo número da execução do GitHub Actions (`GITHUB_RUN_NUMBER`).
- Certificado SHA-256 histórico esperado:
  `ff4769dbd777448b4087d721fbc74efece8dc4808d9acbf3e4e855f534c35fed`
- A chave de assinatura de debug é restaurada/salva no cache GitHub Actions com chave baseada no nome da branch:
  `meu-treino-debug-signing-v1-${github.ref_name}`.

**Não renomear nem trocar a branch de desenvolvimento sem planejar a migração da chave/certificado.** Não gerar APKs com uma assinatura diferente e apresentá-los como atualização compatível com as instalações anteriores.

## 5. Artefatos esperados

O workflow publica o artefato `meu-treino-android-debug`, com os seguintes caminhos internos:

- `android/app/build/outputs/apk/debug/app-debug.apk` — aplicativo Android/celular.
- `android/wear/build/outputs/apk/debug/wear-debug.apk` — aplicativo Wear OS/relógio.
- `android-studio-project.zip` — projeto Android Studio empacotado.

Na entrega, disponibilizar links separados para Android e Watch e, quando disponível, o ZIP do projeto.

Não declarar que a build está pronta apenas porque o commit foi publicado. É necessário confirmar:
- execução do workflow concluída com `success`;
- execução referente ao commit esperado;
- artefato presente e baixável;
- APKs Android e Watch presentes no ZIP;
- identidade de pacote, versionCode e assinatura validados;
- integridade dos arquivos extraídos (tipo, tamanho e, preferencialmente, SHA-256).

## 6. Procedimento obrigatório ao retomar em uma conversa nova

1. Ler este arquivo e consultar o HEAD atual da branch oficial no GitHub.
2. Consultar as execuções recentes do workflow para essa branch.
3. Identificar o último commit que realmente gerou APKs com sucesso.
4. Recuperar a lista de ajustes da conversa anterior e transformá-la em checklist explícito.
5. Comparar os arquivos atuais com o último commit; não sobrescrever correções já existentes com versões antigas.
6. Fazer as alterações na branch oficial, mantendo `main` intocada.
7. Revisar diffs e validar sintaxe/consistência antes de criar o commit.
8. Criar um commit consolidado e aguardar o Actions terminar sem disparar commits concorrentes.
9. Verificar run, jobs, artefatos, APKs e assinaturas; baixar e extrair os três arquivos.
10. Atualizar este documento com a nova build, run ID, commit, artifact ID, checksums, alterações e pendências.

### Diagnóstico rápido quando o APK não aparece

- **Não existe nova execução:** verificar se houve commit na branch correta e se os arquivos alterados estão nos filtros `paths`; alternativamente disparar manualmente com `workflow_dispatch`.
- **Execução cancelada:** verificar concorrência `cancel-in-progress: true` e se outro push iniciou uma nova execução.
- **Falha em Gradle:** abrir os logs da etapa `Build debug APK` e corrigir o erro real antes de tentar novamente.
- **Falha na validação de assinatura:** não trocar a chave; verificar cache/branch e recuperar a identidade histórica.
- **Execução bem-sucedida sem artefato:** conferir a etapa `Upload APK and Android Studio project` e a lista de artifacts do run.

## 7. Estado funcional conhecido da Build 160

As seguintes mudanças estavam incorporadas e passaram pelo workflow da Build 160:

- Cartão de metas diárias com contador de dias do mês em que as três metas foram atingidas; objetivo mensal exibido como 25 dias.
- Histórico de datas de conclusão das três metas em `dailyGoalsCompletionDatesV1`.
- Catálogo de conquistas ampliado para 80, preservando os IDs das 60 conquistas anteriores e incluindo conquistas para metas diárias e recursos Wear OS.
- Registro de atividade GPS com indicação de início pelo relógio para contabilização das conquistas correspondentes.
- Botão Watch “Concluir atividade” em verde e “Descartar” em vermelho.
- Tela Watch de seleção de atividades organizada em cartões temáticos arredondados, cada um com botão “Iniciar atividade”.
- Painel de configurações/perfil com título “Meu Treino Watch”, referência ao Wear OS, explicação expansível “Ver mais/Ver menos” e ícone de relógio no estilo visual do app.
- Recursos existentes de contador de passos, metas e sincronização com Wear OS mantidos.

Observações:
- O workflow confirma compilação e verificações automatizadas, mas não comprova o funcionamento em aparelho físico.
- O sensor de passos depende do suporte/permissões do dispositivo e do ciclo de vida do app; não presumir coleta contínua após encerramento forçado do processo.
- Atividades GPS iniciadas no relógio usam o telefone pareado para monitoramento GPS, conforme implementação existente.

## 8. Pendências e campos para a próxima atualização

### Build 161
- [x] Recuperar os três ajustes solicitados na conversa anterior.
- [x] Comparar com a implementação da Build 160 e preservar os recursos existentes.
- [x] Implementar ajustes de metas diárias, navegação de atividades no Watch e Tile.
- [x] Revisar e publicar o diff consolidado na branch oficial.
- [x] Workflow #161 concluído com sucesso para o commit esperado.
- [x] Validar APKs Android e Watch, applicationId, versionCode e assinatura histórica.
- [x] Validar ZIP do projeto Android Studio e calcular SHA-256 dos três arquivos.
- [x] Registrar run ID, artifact ID, checksums e pendência de teste físico.

### Preencher após cada build
- Número da build: 161
- Run ID / link: 53261921614 — https://github.com/SXL-GHW/Meu_Treino/actions/runs/53261921614
- Commit SHA: 583ab0be6e04a4ade21660ca07d29ec7cd177796
- Resultado: success
- Artifact ID: 18451377308
- SHA-256 do APK Android: 979c900fa524f5cb3ebde615eafb0895bf74987a7324ff660aa8df485c6360ed
- SHA-256 do APK Watch: 3301acf7e5cb4630bf24e33a15a9a78db4b69814cbb4b5abcd71924fc78c4b8b
- SHA-256 do ZIP Android Studio: ceef9fe14bfe1182db598271b745db410bfd7ae12ed1fc5a71261d7a07849608
- Alterações incluídas: explicações de metas movidas para Editar metas; nova tela inicial de Atividades no Watch; Tile de metas com valores/percentuais e barras mais legíveis.
- Testes físicos realizados: nenhum nesta execução.
- Pendências conhecidas: validar navegação/legibilidade em aparelho físico celular e Galaxy Watch.

---

**Orientação para a próxima conversa:** comece lendo este arquivo no repositório e verificando o estado atual da branch/Actions. Em seguida, peça/recupere o checklist de alterações da conversa anterior (Build 161). Não comece do zero e não trate o status histórico deste documento como substituto da verificação do HEAD e do último workflow no GitHub.
