package br.com.nutricarol.app;

import android.os.Bundle;
import android.webkit.WebSettings;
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
    }
}
