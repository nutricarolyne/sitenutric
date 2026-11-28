"""Gera os e-mails do login (Supabase Auth) com a identidade da Carolyne.

Rode `python3 supabase/emails/gerar.py` depois de mudar textos ou cores. Ele recria os .html desta pasta.
Para valer, cole cada um em Supabase → Authentication → Emails → Templates (assunto e corpo).
As partes {{ .ConfirmationURL }}, {{ .Email }} etc. são preenchidas pelo Supabase na hora do envio.
"""

from pathlib import Path

SITE = 'https://nutricarolyne.github.io/sitenutric/'
LOGO = SITE + 'marca/logo.png'
WHATSAPP = 'https://wa.me/5531971310562'
EMAIL = 'carolynepereira.consultorio@gmail.com'

# Paleta Rosé, a do papel timbrado (apps/web/src/index.css).
C = {
    'fundo': '#f9f2ec',
    'cartao': '#ffffff',
    'claro': '#fbeee9',
    'borda': '#f0dcd4',
    'medio': '#e6b3a8',
    'forte': '#a14d5a',
    'escuro': '#6f3340',
    'texto': '#3b2a2e',
    'suave': '#8a6f74',
    # Cores da identidade da Carolyne (perfil do GitHub), usadas no e-mail de confirmação.
    'marca': '#c1767f',
    'dourado': '#eac47b',
}

TITULO = "font-family:'Playfair Display',Georgia,'Times New Roman',serif"
CORPO = "font-family:'Plus Jakarta Sans',Arial,Helvetica,sans-serif"


def linhas(itens):
    """Quadro com pares rótulo / valor, como o 'Quem pediu' dos e-mails da Rolezando."""
    if not itens:
        return ''
    tr = []
    for i, (rotulo, valor) in enumerate(itens):
        borda = '' if i == len(itens) - 1 else f'border-bottom:1px solid {C["borda"]};'
        tr.append(
            f'<tr><td style="{CORPO};padding:11px 16px;font-size:12px;color:{C["suave"]};{borda}">{rotulo}</td>'
            f'<td align="right" style="{CORPO};padding:11px 16px;font-size:13px;font-weight:700;color:{C["texto"]};{borda}">{valor}</td></tr>'
        )
    return (
        f'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" '
        f'style="border:1px solid {C["borda"]};border-radius:12px;border-collapse:separate;margin:0 0 22px">{"".join(tr)}</table>'
    )


def email(*, preheader, titulo, saudacao, texto, botao, itens=(), aviso, rodape_extra='', faixa=None, cor_aviso=None):
    """faixa: par de cores da faixa do topo; cor_aviso: cor da borda do aviso. Sem elas, vale a paleta Rosé."""
    faixa_ini, faixa_fim = faixa or (C['forte'], C['medio'])
    cor_aviso = cor_aviso or C['forte']
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>{titulo}</title>
</head>
<body style="margin:0;padding:0;background:{C["fundo"]};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">{preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{C["fundo"]};">
<tr><td align="center" style="padding:32px 16px;">

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:{C["cartao"]};border-radius:18px;border:1px solid {C["borda"]};border-collapse:separate;overflow:hidden;">
<tr><td style="height:5px;line-height:5px;font-size:0;background:{faixa_ini};background-image:linear-gradient(90deg,{faixa_ini},{faixa_fim});">&nbsp;</td></tr>
<tr><td style="padding:26px 28px 0;">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td style="vertical-align:middle;"><img src="{LOGO}" width="44" alt="" style="display:block;width:44px;height:auto;border:0;"></td>
    <td style="vertical-align:middle;padding-left:12px;">
      <div style="{TITULO};font-size:19px;color:{C["escuro"]};line-height:1.1;">Carolyne Pereira</div>
      <div style="{CORPO};font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:{C["suave"]};margin-top:3px;">Nutricionista · Saúde da mulher</div>
    </td>
  </tr></table>
</td></tr>
<tr><td style="padding:24px 28px 8px;">
  <h1 style="{TITULO};font-weight:500;font-size:25px;line-height:1.25;color:{C["escuro"]};margin:0 0 16px;">{titulo}</h1>
  <p style="{CORPO};font-size:15px;line-height:1.6;color:{C["texto"]};margin:0 0 10px;">{saudacao}</p>
  <p style="{CORPO};font-size:15px;line-height:1.6;color:{C["texto"]};margin:0 0 22px;">{texto}</p>
  {linhas(list(itens))}
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="border-radius:12px;background:{C["forte"]};">
    <a href="{{{{ .ConfirmationURL }}}}" style="{CORPO};display:block;padding:15px 20px;font-size:15px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:12px;">{botao}</a>
  </td></tr></table>
  <p style="{CORPO};font-size:12px;line-height:1.5;color:{C["suave"]};margin:18px 0 4px;">Se o botão não abrir, copie este endereço no navegador:</p>
  <p style="{CORPO};font-size:12px;line-height:1.5;margin:0 0 20px;word-break:break-all;"><a href="{{{{ .ConfirmationURL }}}}" style="color:{C["forte"]};">{{{{ .ConfirmationURL }}}}</a></p>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 26px;"><tr>
    <td style="{CORPO};background:{C["claro"]};border-left:3px solid {cor_aviso};border-radius:8px;padding:12px 14px;font-size:12.5px;line-height:1.5;color:{C["escuro"]};">{aviso}</td>
  </tr></table>
</td></tr>
</table>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin-top:14px;background:{C["cartao"]};border-radius:14px;border:1px solid {C["borda"]};border-collapse:separate;">
<tr><td style="padding:18px 22px;">
  <p style="{CORPO};font-size:13px;font-weight:700;color:{C["texto"]};margin:0 0 6px;">Precisa de ajuda?</p>
  <p style="{CORPO};font-size:12.5px;line-height:1.55;color:{C["suave"]};margin:0;">Fale com a Carolyne pelo <a href="{WHATSAPP}" style="color:{C["forte"]};font-weight:700;text-decoration:none;">WhatsApp</a> ou escreva para <a href="mailto:{EMAIL}" style="color:{C["forte"]};font-weight:700;text-decoration:none;">{EMAIL}</a>.{rodape_extra}</p>
</td></tr>
</table>

<p style="{CORPO};font-size:11px;line-height:1.6;color:{C["suave"]};text-align:center;margin:18px 0 0;">
  Carolyne Pereira · Nutricionista · CRN9 30224<br>
  <a href="{SITE}" style="color:{C["suave"]};">nutricarolyne.github.io/sitenutric</a><br>
  Este é um e-mail automático. Para falar com a gente, use os contatos acima.
</p>

</td></tr>
</table>
</body>
</html>
'''


OLA = '{{ if .Data.nome }}Olá, <strong>{{ .Data.nome }}</strong>!{{ else }}Olá!{{ end }}'

MODELOS = {
    'confirmar-cadastro': dict(
        assunto='Confirme o seu e-mail para entrar',
        preheader='Falta só um passo para acessar a sua área.',
        titulo='Confirme seu e-mail',
        saudacao=OLA,
        texto='Você criou uma conta no site da nutricionista <strong>Carolyne Pereira</strong>. Toque no botão abaixo para confirmar o seu e-mail e acessar a sua área.',
        botao='Confirmar meu e-mail',
        itens=[('Conta', '{{ .Email }}')],
        aviso='Se você não criou esta conta, pode ignorar este e-mail. Nada vai acontecer.',
        faixa=(C['marca'], C['dourado']),
        cor_aviso=C['marca'],
    ),
    'nova-senha': dict(
        assunto='Crie uma senha nova',
        preheader='Recebemos um pedido para trocar a sua senha.',
        titulo='Vamos criar uma senha nova?',
        saudacao='Olá!',
        texto='Recebemos um pedido para trocar a senha da sua conta. Toque no botão abaixo e escolha a senha nova. O link vale por <strong>1 hora</strong> e funciona uma vez só.',
        botao='Criar senha nova',
        itens=[('Conta', '{{ .Email }}')],
        aviso='Não foi você? Ignore este e-mail. A sua senha atual continua valendo e ninguém entra sem ela.',
    ),
    'convite': dict(
        assunto='A Carolyne liberou o seu acesso',
        preheader='Crie a sua senha para ver a sua dieta e as consultas.',
        titulo='O seu acesso está pronto',
        saudacao='Olá!',
        texto='A nutricionista <strong>Carolyne Pereira</strong> liberou o seu acesso à área da paciente. Lá você vê a sua dieta, as consultas, a evolução e o diário alimentar. Toque no botão para criar a sua senha.',
        botao='Criar minha senha',
        itens=[('Conta', '{{ .Email }}')],
        aviso='O link funciona uma vez só. Se ele vencer, use “Esqueceu a senha?” na tela de login.',
    ),
    'link-de-acesso': dict(
        assunto='O seu link para entrar',
        preheader='Entre na sua conta com um toque.',
        titulo='O seu link para entrar',
        saudacao='Olá!',
        texto='Toque no botão abaixo para entrar na sua conta sem digitar a senha. O link vale por <strong>1 hora</strong> e funciona uma vez só.',
        botao='Entrar na minha conta',
        itens=[('Conta', '{{ .Email }}')],
        aviso='Não pediu para entrar? Ignore este e-mail. Ninguém entra na sua conta sem abrir este link.',
    ),
    'trocar-email': dict(
        assunto='Confirme o seu e-mail novo',
        preheader='Confirme a troca do e-mail da sua conta.',
        titulo='Confirme o e-mail novo',
        saudacao='Olá!',
        texto='Recebemos um pedido para trocar o e-mail da sua conta. Toque no botão para confirmar.',
        botao='Confirmar e-mail novo',
        itens=[('E-mail atual', '{{ .Email }}'), ('E-mail novo', '{{ .NewEmail }}')],
        aviso='Se você não pediu essa troca, ignore este e-mail e fale com a Carolyne.',
    ),
}

if __name__ == '__main__':
    pasta = Path(__file__).parent
    for nome, m in MODELOS.items():
        assunto = m.pop('assunto')
        (pasta / f'{nome}.html').write_text(email(**m), encoding='utf-8')
        print(f'{nome}.html  ·  assunto: {assunto}')
