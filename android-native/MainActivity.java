package com.remotac.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

/**
 * MainActivity registering the custom IrBlasterPlugin for Capacitor.
 * Copy into: android/app/src/main/java/com/remotac/app/MainActivity.java
 */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(IrBlasterPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
