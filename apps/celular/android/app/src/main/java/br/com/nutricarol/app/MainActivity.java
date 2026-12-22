package br.com.nutricarol.app;

import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Mantém as telas proporcionais mesmo com a fonte do celular aumentada nas configurações.
        WebSettings ajustes = getBridge().getWebView().getSettings();
        ajustes.setTextZoom(100);
        ajustes.setSupportZoom(false);
        ajustes.setBuiltInZoomControls(false);
        ajustes.setDisplayZoomControls(false);
        // Sem o brilho/elástico do Android ao puxar além do fim da página.
        getBridge().getWebView().setOverScrollMode(android.view.View.OVER_SCROLL_NEVER);
        // Imprimir / salvar em PDF: dentro do app o window.print() não faz nada (apps/web/src/lib/imprimir.ts).
        getBridge().getWebView().addJavascriptInterface(new Impressao(), "AndroidImpressao");
        // Fundo e ícones das barras do celular nas cores do tema do site (apps/web/src/lib/barrasDoSistema.ts).
        getBridge().getWebView().addJavascriptInterface(new Barras(), "AndroidBarras");
    }

    /**
     * A página fica entre as barras do celular; o que aparece atrás delas é o fundo da janela.
     * Em cima vai a cor do fundo do site e embaixo a da barra de abas, com ícones claros no tema escuro.
     */
    private class Barras {
        @JavascriptInterface
        public void pintar(final String topo, final String base, final boolean escuro) {
            runOnUiThread(() -> {
                try {
                    int corDeCima = Color.parseColor(topo);
                    int corDeBaixo = Color.parseColor(base);
                    // O meio fica escondido atrás da página; só as pontas (atrás das barras) aparecem.
                    getWindow().getDecorView().setBackground(
                        new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[] { corDeCima, corDeCima, corDeBaixo, corDeBaixo })
                    );
                    WindowInsetsControllerCompat barras = new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
                    barras.setAppearanceLightStatusBars(!escuro);
                    barras.setAppearanceLightNavigationBars(!escuro);
                } catch (IllegalArgumentException corInvalida) {
                    // Cor fora do formato #rrggbb: mantém as barras como estão.
                }
            });
        }
    }

    /** Abre a tela de impressão do Android (com "Salvar como PDF") para a página aberta no app. */
    private class Impressao {
        @JavascriptInterface
        public void imprimir(final String titulo) {
            runOnUiThread(() -> {
                WebView webView = getBridge().getWebView();
                PrintManager impressao = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                String nome = (titulo == null || titulo.trim().isEmpty()) ? "Deméter App" : titulo.trim();
                impressao.print(nome, webView.createPrintDocumentAdapter(nome), new PrintAttributes.Builder().build());
            });
        }
    }
}
