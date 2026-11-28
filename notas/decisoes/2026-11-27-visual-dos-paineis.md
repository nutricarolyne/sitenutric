# 27/11/2026: repaginada visual dos painéis

## Pedido

Dar uma repaginada no visual dos painéis (nutricionista, admin e área da paciente).

## O que mudou

- **Menu lateral:** fundo levemente rosado, separado do conteúdo por uma linha. O item ativo virou um cartão claro com o ícone na cor da marca e uma barrinha na borda, no lugar do bloco vinho cheio. Os itens da nutricionista ficaram em grupos: Atendimento, Planos alimentares e Gestão. Financeiro mostra "Em breve".
- **Perfil e Sair:** juntos num cartão no fim do menu, com o botão de sair ao lado do nome.
- **Barra do topo:** fica presa ao rolar a página, com fundo translúcido.
- **Títulos das páginas:** na fonte Playfair Display, a mesma do nome no logo, na cor da marca.
- **Cards de números:** rótulo em cima, número grande e ícone no canto. Ficaram mais baixos e fáceis de ler. O card de filtro ativo ganha fundo rosado.
- **Cards em geral:** contorno fino e sombra mais curta, valendo para o site inteiro.
- **Próxima consulta (início):** fundo em degradê da cor da marca.
- **Celular:** na barra de baixo, o item ativo ganha uma pílula atrás do ícone, no lugar do bloco vinho.
- **Área da paciente:** faixa de boas-vindas em degradê com a próxima consulta, abas com ícones e títulos de seção com ícone.

Tudo segue as paletas do admin (Rosé, Sálvia, Lavanda, Terracota) e o tema escuro, porque as cores novas são misturas das cores da paleta.

## Onde mudar

| O quê | Onde |
|---|---|
| Classes do menu lateral, barra do topo e barra do celular | `apps/web/src/components/layout/shell.ts` |
| Grupos do menu | campo `section` em `apps/web/src/config/navigation.ts` |
| Sombra dos cards e cor do menu lateral | `--shadow-card` e `--color-sidebar` em `apps/web/src/index.css` |
| Cards de números e títulos de seção | `apps/web/src/components/ui/Card.tsx` |

## Backup

Cópia do projeto antes da mudança: `backup-antes-repaginada-2026-11-27.tgz`, na raiz do projeto. Pode mover para `Carol-backups`.
