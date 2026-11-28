# E-mails do login

Modelos dos e-mails que o Supabase manda, com a identidade da Carolyne (paleta Rosé, logo, Playfair Display), no mesmo formato dos e-mails da Rolezando.

| Arquivo | No Supabase (Authentication → Emails → Templates) | Assunto |
|---|---|---|
| `confirmar-cadastro.html` | Confirm sign up | Confirme o seu e-mail para entrar |
| `nova-senha.html` | Reset password | Crie uma senha nova |
| `convite.html` | Invite user | A Carolyne liberou o seu acesso |
| `link-de-acesso.html` | Magic link or OTP | O seu link para entrar |
| `trocar-email.html` | Change email address | Confirme o seu e-mail novo |

**Para aplicar:** o Supabase só deixa editar os modelos depois de ligar um SMTP próprio (Authentication → Emails → SMTP Settings). Depois, em cada modelo, cole o assunto e o conteúdo do arquivo.

**Para mudar textos ou cores:** edite `gerar.py` e rode `python3 supabase/emails/gerar.py`.
