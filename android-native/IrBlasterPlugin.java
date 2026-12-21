package com.remotac.app;

import android.content.Context;
import android.hardware.ConsumerIrManager;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;

/**
 * Native Capacitor plugin bridging RemotAC web UI to Android ConsumerIrManager.
 * Copy into: android/app/src/main/java/com/remotac/app/IrBlasterPlugin.java
 */
@CapacitorPlugin(name = "IrBlaster")
public class IrBlasterPlugin extends Plugin {

    private ConsumerIrManager getIrManager() {
        Context context = getContext();
        if (context == null) {
            return null;
        }
        return (ConsumerIrManager) context.getSystemService(Context.CONSUMER_IR_SERVICE);
    }

    @PluginMethod
    public void hasIrEmitter(PluginCall call) {
        ConsumerIrManager irManager = getIrManager();
        boolean available = irManager != null && irManager.hasIrEmitter();
        JSObject result = new JSObject();
        result.put("available", available);
        call.resolve(result);
    }

    @PluginMethod
    public void transmit(PluginCall call) {
        ConsumerIrManager irManager = getIrManager();
        if (irManager == null || !irManager.hasIrEmitter()) {
            call.reject("Perangkat Android ini tidak memiliki pemancar inframerah (IR Blaster).");
            return;
        }

        Integer frequency = call.getInt("frequency", 38000);
        JSArray patternArray = call.getArray("pattern");
        if (frequency == null || frequency < 10000 || frequency > 100000) {
            call.reject("Frekuensi carrier IR tidak valid.");
            return;
        }
        if (patternArray == null || patternArray.length() == 0) {
            call.reject("Pola pulsa IR kosong.");
            return;
        }

        try {
            int[] pattern = new int[patternArray.length()];
            for (int i = 0; i < patternArray.length(); i++) {
                int duration = patternArray.getInt(i);
                if (duration <= 0) {
                    call.reject("Durasi pulsa IR harus bernilai positif (mikrodetik).");
                    return;
                }
                pattern[i] = duration;
            }

            irManager.transmit(frequency, pattern);

            JSObject result = new JSObject();
            result.put("ok", true);
            result.put("frequency", frequency);
            result.put("pulses", pattern.length);
            call.resolve(result);
        } catch (JSONException e) {
            call.reject("Format array pola pulsa IR tidak valid.", e);
        } catch (Exception e) {
            call.reject("Gagal memancarkan sinyal IR: " + e.getMessage(), e);
        }
    }
}
