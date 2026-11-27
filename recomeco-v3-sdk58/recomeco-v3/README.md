# RECOMEÇO V3 — React Native + Expo SDK 58

Aplicativo acadêmico de apoio ao acompanhamento de hábitos, autocuidado, redução de danos e busca de apoio. Não realiza diagnóstico nem substitui profissionais de saúde.

## Novidades da V3
- Transição suave (fade + pequeno deslocamento) ao trocar de aba, usando `Animated` do próprio React Native.
- Barra de progresso da meta com preenchimento animado.
- Mantidas as funções da V2: configuração inicial, categorias, metas de 7/15/30/60/90 dias, check-in diário, sequência atual e recorde, evolução de 7 e 30 dias, conquistas, diário com humor, dicas gerais e por categoria, pausa consciente, lembretes locais, apoio rápido e contato de confiança.
- Dados continuam armazenados localmente com AsyncStorage.
- Removida a propriedade `newArchEnabled` que causou falha no `expo-doctor`.
- Dependências do Babel e notificações declaradas no projeto.

## Requisitos
- Node.js 22.13 ou superior.
- VS Code.
- Expo Go compatível com Expo SDK 58.
- Notebook e celular na mesma rede Wi-Fi; se a rede bloquear a conexão local, tente o modo Tunnel.

## Instalação limpa
1. Extraia o ZIP.
2. Abra a pasta `recomeco-v3` no VS Code (a pasta que contém `package.json`).
3. Abra o terminal nessa pasta.
4. Execute um comando por vez:

```bash
npm install
npx expo install --fix
npx expo-doctor
npx expo start -c
```

Se a rede da faculdade bloquear a conexão local:

```bash
npm run start:tunnel
```

Escaneie o QR Code com o Expo Go. Não use QR Code antigo.

## Sobre a rede
O Metro roda no notebook. O celular precisa alcançar esse servidor. O modo Tunnel pode ajudar em redes que isolam dispositivos, mas depende de internet e pode ser mais lento. Faça um teste antes da apresentação.

## Privacidade e limites
- Os dados ficam no aparelho; não há conta, servidor ou sincronização na nuvem.
- O contato de confiança é opcional.
- Em emergência médica no Brasil, ligue 192. O CVV atende pelo 188 para apoio emocional e não substitui emergência.
- Para álcool e algumas substâncias/medicamentos, interromper abruptamente pode causar abstinência perigosa. Procure orientação profissional.

## Estrutura
- `App.js`: telas, navegação, animações e lógica.
- `src/data.js`: categorias, dicas, conquistas e conteúdo de apoio.
- `src/theme.js`: cores.
- `app.json`: configuração Expo e plugin de notificações.

## Animações implementadas
- Troca de abas: opacidade e deslocamento vertical curto.
- Barra de progresso: preenchimento animado conforme a meta.
- As animações usam `Animated` e `Easing` do React Native, sem biblioteca externa.

## Observação de teste
O ZIP e os arquivos de configuração foram verificados, mas a execução em aparelho físico/Expo Go não foi validada neste ambiente. Rode `npx expo-doctor` antes de apresentar.
