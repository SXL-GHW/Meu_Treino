# Meu Treino — Status de desenvolvimento

> Documento de continuidade técnica. Atualizar ao concluir cada build e sempre que houver mudança de branch, workflow, assinatura ou processo de entrega.
> Última revisão deste registro: 2027-01-02.

## 1. Fonte oficial do projeto

- Repositório: https://github.com/SXL-GHW/Meu_Treino
- Branch oficial de desenvolvimento: `patch/stability-session-restart-2026-12-31`
- Branch `main`: **não usar para desenvolvimento nem para publicar correções deste ciclo**.
- Último commit de código/build confirmado: Build 163 —
  `692a7b0d048a99184d3dde3e8032091f277f6bb1`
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

### Build 162 — melhorias implementadas e compiladas

- Run: [GitHub Actions #162](https://github.com/SXL-GHW/Meu_Treino/actions/runs/53282999562)
- Run ID: `53282999562`
- Commit de código: `2b835bce8ac50240e4390b3ab1f7cf06a18bc097`
- Resultado: **success**
- Alterações implementadas:
  - Alerta de fim do descanso do Watch reforçado com um alarme de despertar (`AlarmManager`) como caminho de reserva, mantendo o serviço em primeiro plano, o bloqueio parcial de CPU e o alerta vibratório direto.
  - Caminhos de alerta do serviço e do alarme usam um único despachante com proteção contra vibração/notificação duplicada para o mesmo fim de descanso.
  - Metas diárias: remoção do botão de atualização manual após ativação do sensor e substituição por registro discreto de última leitura/sincronização; contador mensal sem barra/separador; ação renomeada para **Definir metas** e visual mais sutil; explicações recolhidas em **Ver mais**.
  - Watch: tela inicial de Atividades sem texto detalhado; lista de atividades com botões diretos nomeados, sem cartões individuais; botões **Concluir atividade** e **Descartar atividade** com dimensões iguais às ações de encerramento do treino.
- A compilação Android/Wear OS e as verificações automáticas da execução passaram. Os APKs deste run não foram entregues porque o feedback do sensor ainda precisava de uma pequena correção de toast, incorporada na Build 163.

### Build 163 — última build com APKs confirmados

- Run: [GitHub Actions #163](https://github.com/SXL-GHW/Meu_Treino/actions/runs/53283397072)
- Run ID: `53283397072`
- Commit de código: `692a7b0d048a99184d3dde3e8032091f277f6bb1`
- Resultado: **success**
- Artifact: `meu-treino-android-debug`
- Artifact ID: `18459393909`
- Digest SHA-256 do artefato ZIP: `8874fc92706d4a2c12bd347aa6f223f7c0a7c0ca983cbc91d76835968fdbe0b6`
- Application ID dos dois APKs: `com.sxlghw.meutreino`
- versionCode: `163` nos dois APKs
- versionName: `2.0.0-alpha.1`
- Certificado SHA-256 dos dois APKs (igual ao histórico): `ff4769dbd777448b4087d721fbc74efece8dc4808d9acbf3e4e855f534c35fed`
- Build Gradle: **BUILD SUCCESSFUL in 2m 29s**
- Verificações automáticas: sintaxe JavaScript, build Android/Wear OS, identidade de pacote/versão, assinatura dos dois APKs, ausência de imagens dos guias de exercícios no APK Watch e empacotamento do projeto Android Studio — todas passaram.
- Arquivos extraídos do artefato e conferidos:
  - Android: `Meu-Treino-Android-Build163.apk`, 14,649,351 bytes; SHA-256 `c814d77f45a77ccd61e5b7ffa4efa9698ddb0241e5fbcf099861e3ba0ede717d`.
  - Watch: `Meu-Treino-Watch-Build163.apk`, 47,139,467 bytes; SHA-256 `1790b603f6fa324a6dbdb1f7c0548c9822487bcf7113658174edc59dd4a91c64`.
  - Android Studio: `Meu-Treino-Android-Studio-Build163.zip`, 98,454,341 bytes; SHA-256 `4e130f8fe03fbeae654ee8a2be20d634f54df32585fbc2026948603b766250b4`.
- O ZIP principal do artefato, os dois APKs e o ZIP do Android Studio passaram na verificação de integridade (`unzip -t`).
- A última correção nesta build garante que o handler do sensor não mostre toast de sucesso/informação quando o sensor já está ativo; o horário permanece apenas no log pequeno do card.
- Teste físico desta build: **pendente**, especialmente confirmar a vibração de fim do descanso com a tela do Galaxy Watch apagada.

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

## 7. Estado funcional conhecido da Build 163

As seguintes mudanças estavam incorporadas e passaram pelo workflow da Build 160:

- Cartão de metas diárias com contador de dias do mês em que as três metas foram atingidas; objetivo mensal exibido como 25 dias.
- Histórico de datas de conclusão das três metas em `dailyGoalsCompletionDatesV1`.
- Catálogo de conquistas ampliado para 80, preservando os IDs das 60 conquistas anteriores e incluindo conquistas para metas diárias e recursos Wear OS.
- Registro de atividade GPS com indicação de início pelo relógio para contabilização das conquistas correspondentes.
- Botão Watch “Concluir atividade” em verde e “Descartar” em vermelho.
- Tela Watch de seleção de atividades organizada em cartões temáticos arredondados, cada um com botão “Iniciar atividade”.
- Painel de configurações/perfil com título “Meu Treino Watch”, referência ao Wear OS, explicação expansível “Ver mais/Ver menos” e ícone de relógio no estilo visual do app.
- Recursos existentes de contador de passos, metas e sincronização com Wear OS mantidos.



### Alterações adicionais vigentes na Build 163

- Card de Metas diárias do celular apresenta data/hora da última leitura/sincronização do sensor em texto discreto, sem botão manual de atualização depois de ativado e sem popup de sucesso quando o sensor está ativo.
- Contador mensal conserva apenas o rótulo e o valor, sem barra de progresso/separador visual.
- Ação **Definir metas** é secundária e discreta; textos explicativos do modal estão em **Ver mais**.
- Watch: entrada de Atividades com CTA no padrão do treino; lista de atividades em botões diretos com o nome da atividade; ações de concluir/descartar seguem dimensões padronizadas das ações do treino.
- Alerta de descanso combina o timer mantido pelo serviço em primeiro plano com um alarme de despertar de reserva; o despachante impede o mesmo alerta de vibrar duas vezes.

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


### Build 162–163
- [x] Reforçar o alerta vibratório de fim do descanso com caminho de despertar de reserva e proteção contra duplicidade.
- [x] Ajustar o card de metas diárias, log de sincronização, contador mensal, ação Definir metas e explicação expansível.
- [x] Simplificar a navegação de atividades e padronizar os botões no Watch.
- [x] Corrigir o toast informativo do sensor ativo para que a atualização de estado não exiba popup de sucesso.
- [x] Workflow #162 concluído com sucesso; workflow #163 concluído com sucesso para o commit final.
- [x] Validar pacote, versionCode, certificado histórico e integridade dos três arquivos da Build 163.
- [ ] Testar fisicamente a vibração quando a tela do Galaxy Watch estiver apagada.
- [ ] Testar no aparelho o novo layout do card de metas e as três telas de Atividades do Watch.

### Última build confirmada
- Número da build: 163
- Run ID / link: 53283397072 — https://github.com/SXL-GHW/Meu_Treino/actions/runs/53283397072
- Commit SHA: 692a7b0d048a99184d3dde3e8032091f277f6bb1
- Resultado: success
- Artifact ID: 18459393909
- Digest SHA-256 do artefato: 8874fc92706d4a2c12bd347aa6f223f7c0a7c0ca983cbc91d76835968fdbe0b6
- SHA-256 APK Android: c814d77f45a77ccd61e5b7ffa4efa9698ddb0241e5fbcf099861e3ba0ede717d
- SHA-256 APK Watch: 1790b603f6fa324a6dbdb1f7c0548c9822487bcf7113658174edc59dd4a91c64
- SHA-256 ZIP Android Studio: 4e130f8fe03fbeae654ee8a2be20d634f54df32585fbc2026948603b766250b4
- Certificado SHA-256: ff4769dbd777448b4087d721fbc74efece8dc4808d9acbf3e4e855f534c35fed
- Pendência principal: confirmação física da vibração de descanso com tela apagada no Galaxy Watch.


---

**Orientação para a próxima conversa:** comece lendo este arquivo no repositório, verificando o HEAD e o último workflow da branch. A última build entregue é a 163. Comece pelo teste físico da vibração com a tela apagada e pela conferência das novas interfaces no celular e no Galaxy Watch; não recomece o desenvolvimento do zero.


### Build 164 — melhorias solicitadas em 2027-01-02
- **Definir metas:** rótulo em duas linhas, fonte ligeiramente maior e alinhamento no canto superior direito.
- **Passeio com pet:** novo tipo na seleção do celular/Watch; duração total é preservada, tempo ativo é calculado por movimento GPS, calorias leves são estimadas apenas sobre o tempo em movimento e passos são estimados a partir da distância GPS. O histórico diferencia minutos totais, minutos ativos e passos estimados; metas diárias usam o campo de minutos ativos quando presente.
- **Descarte no Watch:** comando tratado diretamente pelo listener nativo do telefone, limpando sessão/serviço GPS sem depender da WebView em primeiro plano; limpeza local do Watch ocorre após o envio do comando à Data Layer.
- **Tile Metas diárias:** novo layout AMOLED em cartões compactos com valor, meta, percentual e barras; descrição e prévia para o seletor do Wear OS.
- **Teste físico pendente:** confirmar que o Tile aparece ao adicionar/reordenar no relógio e no app Galaxy Wearable; testar descarte com o app do telefone fechado; fazer um Passeio com pet real com paradas para avaliar o tempo em movimento.
- Código anterior da Build 163 preservado; a nova build depende da validação automática do workflow.


### Build 164 — primeira tentativa
- O commit inicial da atualização foi enviado, mas o workflow #164 falhou na compilação Java por um escape duplicado na string JSON do helper nativo de descarte.
- O erro foi identificado no log da etapa `compileDebugJavaWithJavac`; a linha foi corrigida para usar escapes Java convencionais.
- Esta correção será validada no próximo workflow automático. Nenhum APK foi produzido pela execução 164.

### Build 165 — primeira tentativa corrigida
- A compilação Java passou e o Kotlin do Watch também compilou.
- O processamento de recursos falhou porque `prepare-android-wear.mjs` limpa `res/drawable-nodpi` para excluir imagens dos guias. A prévia do Tile estava nessa pasta e foi removida pelo script antes do AAPT.
- Correção: mover apenas a prévia do Tile para `res/drawable`, que é preservada pelo script, mantendo a limpeza das imagens grandes de exercícios.
- Nenhum APK foi gerado pela execução 165.


### Build 166 — concluída com sucesso (2027-01-02)
- Run: [GitHub Actions #166](https://github.com/SXL-GHW/Meu_Treino/actions/runs/53302679593)
- Run ID: `53302679593`
- Commit de código: `a11bfebe935dbcf290aa533e98a9ecdb6a3a5c0f`
- Resultado: **success**
- Artifact: `meu-treino-android-debug`
- Artifact ID: `18467791425`
- Digest SHA-256 do ZIP do artifact: `3171b7d13dc95034e904e0f38ab0208db048b788c72a5717f515a966824e8ace`
- Application ID: `com.sxlghw.meutreino` (Android e Wear OS)
- versionCode: `166` nos dois APKs
- versionName: `2.0.0-alpha.1`
- Certificado SHA-256 Android/Watch: `ff4769dbd777448b4087d721fbc74efece8dc4808d9acbf3e4e855f534c35fed` (mesma identidade histórica)
- Gradle: **BUILD SUCCESSFUL**; verificações de JavaScript, package/version, assinatura comum, exclusão das imagens grandes do APK Wear, empacotamento Android Studio e upload do artifact — todas passaram.
- Arquivos extraídos e verificados com `unzip -t`:
  - Android: `Meu-Treino-Android-Build166.apk`, 14.650.351 bytes; SHA-256 `0d9eb1d620cbdd415d3a16c841aa13c026397f63b67c4e290db97afc4a1f336f`.
  - Watch: `Meu-Treino-Watch-Build166.apk`, 47.147.502 bytes; SHA-256 `2835eca08f2422d9efd464a8e6aa0a3a44cdc61550a16a562cd71ae67c1f7bca`.
  - Android Studio: `Meu-Treino-Android-Studio-Build166.zip`, 98.517.730 bytes; SHA-256 `fe8ac6b1e3d5053df2423cdd8fd27ebcfedb36f88db28f7c4c7109b16e058528`.
- Foi conferida a presença do recurso `res/drawable/tile_daily_goals_preview.png` no APK Watch. A prévia não é removida pelo script que exclui as imagens de exercícios.
- **Teste físico ainda pendente:** verificar no Galaxy Watch a tela de seleção/adição do Tile, layout depois de aplicado, descarte de atividade com o app do celular fechado e comportamento real do Passeio com pet (especialmente a estimativa de tempo em movimento/passos).
- A vibração do fim do descanso com a tela do relógio apagada, registrada como pendente desde Build 163, também ainda depende de confirmação física.

### Build 167–168 — sete ajustes solicitados (2027-01-02)

- Build 167: primeira tentativa interrompida na verificação de sintaxe JavaScript por fechamento ausente no SVG do ícone de patins. Nenhum APK foi gerado.
- Correção aplicada em commit separado; Build 168 validada com sucesso.
- Run: [GitHub Actions #168](https://github.com/SXL-GHW/Meu_Treino/actions/runs/53325116650)
- Run ID: `53325116650`
- Commit de código: `56db72728f1d2a596706fdc3f61f1c15f700a96c`
- Resultado: **success**
- Artifact ID: `18477092159`
- Digest SHA-256 do ZIP do artifact: `bf547fc49b6c0896cfcb2028b79402b67830d942369c12b73f8f78f716735f55`
- Application ID: `com.sxlghw.meutreino` (Android e Wear OS)
- versionCode: `168` nos dois APKs
- versionName: `2.0.0-alpha.1`
- Certificado SHA-256 dos dois APKs: `ff4769dbd777448b4087d721fbc74efece8dc4808d9acbf3e4e855f534c35fed` (identidade histórica preservada)
- Gradle: **BUILD SUCCESSFUL in 2m 59s**. Verificações de sintaxe, compilação, package/version, assinatura, exclusão das imagens grandes de exercícios no APK Watch, empacotamento e upload passaram.
- Alterações implementadas:
  - Ícones vetoriais individuais para corrida, caminhada, ciclismo, trilha e patins; ícone de patinhas mantido para passeio com pet.
  - Indicador circular de hidratação adicionado às metas diárias e conteúdo dos quatro círculos redimensionado.
  - Meta de hidratação configurável, registro de ml por confirmação e lembretes Android com início, fim e intervalo; notificação oferece ação direta para registrar o volume.
  - Conquistas existentes redistribuídas em marcos menores, com migração dos IDs desbloqueados para manter conquistas já obtidas; adicionadas conquistas nominais de janeiro a dezembro com progresso por mês de calendário.
  - Personalização dos cards da tela inicial com persistência das preferências.
  - Telas circulares do Watch ajustadas para título em duas linhas e rolagem adicional; seletor de carga/repetições expande para a área útil e reaproveita valores da série anterior.
  - Tile Metas diárias do Watch atualizado para incluir hidratação.
- Arquivos extraídos e validados:
  - Android: `Meu-Treino-Android-Build168.apk`, 14.660.347 bytes; SHA-256 `b35c44dbe4209b3d544170e65659cf29ca86f39f958d379fba23a819c1b16cd4`.
  - Watch: `Meu-Treino-Watch-Build168.apk`, 47.147.502 bytes; SHA-256 `31d72844f190f1a1f67703dbf81811f5af2ecccd80b7844d75e0d86dfe80aaa5`.
- ZIP principal do artifact (128.332.709 bytes) e ambos os APKs passaram em `unzip -t`; digest do ZIP conferido com a metadata do GitHub.
- **Teste físico pendente:** validar notificações de hidratação (incluindo ação de confirmar com app fechado e após reinício do aparelho), exibição/rolagem nos ecrãs circulares, seleção de carga/repetições e Tile com hidratação. A compilação confirma integração técnica, não substitui teste real nos dispositivos.
