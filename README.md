# Carolyne Pereira · Nutrição da saúde da mulher

Site, painel da nutricionista, área da paciente e administração da nutricionista Carolyne Pereira.

**Site publicado:** https://nutricarolynepereira.github.io/sitenutric/

> **Modo de teste.** Ainda não existe servidor: os dados ficam salvos só no navegador de quem usa. Use apenas dados fictícios. As contas de teste estão em [`notas/acessos-de-teste.md`](notas/acessos-de-teste.md) e são públicas, como este repositório.

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 22 ou mais novo.

```
npm install
npm run dev
```

Depois abra `http://localhost:5173`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Abre o site em modo de desenvolvimento |
| `npm run verificar` | Confere os tipos (TypeScript) |
| `npm test` | Roda os testes |
| `npm run build` | Gera a versão de publicação em `apps/web/dist` |

## Branches

| Branch | Para quê |
|---|---|
| `main` | Versão principal. Todo push aqui publica o site no GitHub Pages. |
| `miguel` | Trabalho do Miguel |
| `carol` | Trabalho da Carol |

Trabalhe na sua branch e, quando estiver pronto, abra um Pull Request para a `main`. O GitHub confere tipos, testes e build em todo push e em todo Pull Request (aba **Actions**). Só depois de juntar na `main` o site publicado muda.

## Pastas

| Pasta | Conteúdo |
|---|---|
| `apps/web` | O site: página pública, painéis e área da paciente (React + Vite + TypeScript) |
| `apps/celular` | App de celular: instruções de instalação (PWA) e scripts do emulador Android em `ferramentas/` |
| `pacotes/nucleo` | Regras e tipos usados por todas as partes (CPF, datas, bioimpedância, análise de prato) |
| `supabase` | Banco de dados, login e arquivos privados: a estrutura (`migrations/`) e os testes de acesso. Veja [`supabase/LEIA-ME.md`](supabase/LEIA-ME.md) |
| `notas` | Regras, decisões e anotações. Comece por [`notas/LEIA-ME.md`](notas/LEIA-ME.md) |
| `.github/workflows` | Verificação automática e publicação no GitHub Pages |

Como o código está organizado: [`notas/regras/organizacao-do-codigo.md`](notas/regras/organizacao-do-codigo.md).

## O que não funciona no GitHub Pages

O Pages só guarda arquivos; não roda servidor. Por isso, no site publicado:

- as avaliações do Google mostram os depoimentos fixos;
- a análise de prato por IA aparece como indisponível;
- a tela de chaves de API do admin não salva nada.

No computador, com `npm run dev`, essas partes funcionam depois de salvar as chaves no admin.

## Chaves e segredos

Chaves de API ficam em `apps/web/.env.local`, que o Git ignora. Nunca coloque chave, senha real ou dado de paciente real no repositório.
