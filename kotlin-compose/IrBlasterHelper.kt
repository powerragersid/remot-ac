package com.remotac.app

import android.content.Context
import android.hardware.ConsumerIrManager

data class IrTransmitResult(
    val transmitted: Boolean,
    val message: String
)

/**
 * Wrapper asli Android ConsumerIrManager untuk memancarkan sinyal inframerah
 * langsung lewat pemancar IR Blaster bawaan HP Android.
 */
class IrBlasterHelper(context: Context) {
    private val irManager: ConsumerIrManager? =
        context.getSystemService(Context.CONSUMER_IR_SERVICE) as? ConsumerIrManager

    fun hasIrEmitter(): Boolean {
        return try {
            irManager?.hasIrEmitter() == true
        } catch (_: Exception) {
            false
        }
    }

    fun transmit(raw: RawIrSignal): IrTransmitResult {
        val manager = irManager
            ?: return IrTransmitResult(false, "Layanan IR Android tidak tersedia di HP ini")
        if (!hasIrEmitter()) {
            return IrTransmitResult(false, "HP ini tidak memiliki pemancar inframerah (mode simulasi)")
        }
        if (raw.carrierFrequencyHz !in 10000..100000 || raw.patternUs.isEmpty()) {
            return IrTransmitResult(false, "Pola atau frekuensi sinyal IR tidak valid")
        }
        return try {
            manager.transmit(raw.carrierFrequencyHz, raw.patternUs)
            IrTransmitResult(true, "Sinyal terkirim via IR HP (${raw.carrierFrequencyHz} Hz)")
        } catch (e: Exception) {
            IrTransmitResult(false, "Gagal memancarkan IR: ${e.message ?: "kesalahan sistem"}")
        }
    }
}
