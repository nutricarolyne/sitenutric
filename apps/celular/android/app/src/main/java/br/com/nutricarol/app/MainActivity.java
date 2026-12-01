package br.com.nutricarol.app;

import android.content.Context;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebSettings;
import android.webkit.WebView;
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
