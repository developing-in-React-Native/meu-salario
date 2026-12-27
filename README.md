<div align="center">

<img src="docs/marca/logo.svg" alt="Logo: Meu Salário" width="120" />

# Meu Salário: app do funcionário

**O funcionário abre o celular e vê quanto ganhou, os dias que trabalhou e o que já recebeu.**

Aplicativo Android em Expo ligado ao sistema de gestão de equipe do restaurante Pedacinho do Céu. O funcionário só consulta e contesta; quem lança dias e pagamentos é o administrador, no sistema web.

🔗 **Sistema de equipe:** [funcionarios.restpedacinhodoceu.com.br](https://funcionarios.restpedacinhodoceu.com.br)

> 🤝 **Vai continuar o projeto (você ou outro agente/dev)?** O app não cria contas. O acesso nasce no sistema web, em **Usuários do App**, e as regras de quem vê o quê estão no banco (RLS), não no aplicativo.

<br/>

![Expo SDK 56](https://img.shields.io/badge/Expo_SDK_56-000020?style=for-the-badge&logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![EAS Build](https://img.shields.io/badge/EAS_Build-000020?style=for-the-badge&logo=expo&logoColor=white)

</div>

---

## 📑 Sumário

1. [O que é](#-o-que-é)
2. [É um SaaS ou Micro-SaaS?](#-é-um-saas-ou-micro-saas)
3. [Visão geral em números](#-visão-geral-em-números)
4. [Como funciona o acesso](#-como-funciona-o-acesso)
5. [Funcionalidades](#-funcionalidades)
6. [Rodar localmente](#-rodar-localmente)
7. [Build de produção (APK/AAB)](#-build-de-produção-apkaab)
8. [Stack](#-stack)
9. [Estrutura de pastas](#-estrutura-de-pastas)
10. [Perguntas frequentes](#-perguntas-frequentes)
11. [Licença](#-licença)

---

## 🎯 O que é

Meu Salário: app Android em Expo para o funcionário acompanhar ganhos, dias trabalhados, vales e pagamentos, contestar valores e exportar PDF. Login pelo Supabase, com cada pessoa vendo só os próprios dados.

---

## 🏷 É um SaaS ou Micro-SaaS?

Aplicativo de um cliente só: é a ponta do funcionário no sistema de equipe do restaurante. Não é vendido por assinatura.

---

## 📊 Visão geral em números

| Item | Quantidade |
|---|---|
| Arquivos no repositório | 31 |
| Linhas de código | 938 |
| Linguagens principais | JavaScript |

Contagem de 25/12/2026, sem dependências nem arquivos gerados pela instalação.

---

## ⚡ Como funciona o acesso

O funcionário **não cria** a conta pelo app. O **administrador do estabelecimento** cria o acesso na plataforma web, em **`/employee-users` ("Usuários do App")**, vinculando um e-mail/senha a um funcionário cadastrado. O funcionário então entra no app com esse e-mail e senha.

- Banco/Auth: Supabase (`yojbnqwrpwpiczzqrejd`), o mesmo da plataforma.
- Login: Supabase Auth → busca o vínculo em `employee_users` → carrega o `employee`.
- Segurança: RLS garante que cada funcionário vê **apenas os seus próprios** dados (`current_employee_id()`).

---

## 🧩 Funcionalidades

- **Início**: saldo a receber, total ganho, recebido, vales, gráfico de 6 meses e status de pagamento.
- **Dias trabalhados**: lista de jornadas (turno, horário, vale, valor) + total.
- **Pagamentos**: histórico com método (PIX, dinheiro, cartão…) e total recebido.
- **Gráficos**: progresso de recebimento (%), ganhos por mês e recebidos por mês.
- **Contestações**: abrir dúvidas/erros sobre pagamentos e ver a resposta do admin.
- **Perfil**: dados do funcionário, **exportar PDF** e **CSV/Excel**, **integrações** (WhatsApp, e-mail, calendário) e logout.

---

## 💻 Rodar localmente

```bash
cd app
npm install
npx expo start        # abrir no Expo Go (Android/iOS) ou emulador
# Android dev build:
npx expo run:android
```

---

## 🚀 Build de produção (APK/AAB)

```bash
npm i -g eas-cli
eas build -p android --profile preview   # APK p/ teste
eas build -p android                      # AAB p/ Play Store
```

---

## 🧱 Stack

Expo · React Navigation (bottom tabs) · @supabase/supabase-js (AsyncStorage) · react-native-chart-kit · expo-print / expo-sharing / expo-file-system (exportação).

---

## 📁 Estrutura de pastas

```text
src/      telas, navegação, contexto de login e acesso ao Supabase
assets/   ícones e abertura
app.json  nome, pacote Android e plugins do Expo
eas.json  perfis de montagem (development, preview e production)
```

---

## ❓ Perguntas frequentes

**Posso criar minha conta pelo app?**
Não. O administrador cria o acesso no sistema web e entrega e-mail e senha.

**Um funcionário consegue ver o salário do outro?**
Não. O banco só devolve as linhas ligadas ao funcionário que entrou.

**Está na Play Store?**
Não há registro de publicação neste repositório. O perfil `preview` gera um APK para instalar direto.

---

## 📄 Licença

Veja o arquivo [LICENSE](LICENSE).

---

<div align="center">

Feito por [Estevam Souza](https://www.estevamsouza.com.br)

</div>
