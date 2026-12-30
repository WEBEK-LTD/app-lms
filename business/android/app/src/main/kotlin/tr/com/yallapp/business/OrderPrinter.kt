package tr.com.yallapp.business

import android.app.Activity
import android.content.Context
import android.os.Bundle
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintDocumentInfo
import android.print.PrintManager
import java.io.FileOutputStream
import java.io.IOException

/** 306 Android's print window on a finished PDF (lib/core/services/print.dart). */
object OrderPrinter {
    fun print(activity: Activity, pdf: ByteArray, name: String, card: Boolean) {
        val manager = activity.getSystemService(Context.PRINT_SERVICE) as PrintManager
        val size = if (card) PrintAttributes.MediaSize.ISO_A6.asLandscape() else PrintAttributes.MediaSize.ISO_A4
        manager.print(name, Adapter(pdf, name), PrintAttributes.Builder().setMediaSize(size).build())
    }

    private class Adapter(private val pdf: ByteArray, private val name: String) : PrintDocumentAdapter() {
        override fun onLayout(old: PrintAttributes?, new: PrintAttributes?, cancel: CancellationSignal?, callback: LayoutResultCallback, extras: Bundle?) {
            if (cancel?.isCanceled == true) return callback.onLayoutCancelled()
            val info = PrintDocumentInfo.Builder("$name.pdf")
                .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT)
                .setPageCount(PrintDocumentInfo.PAGE_COUNT_UNKNOWN)
                .build()
            // The PDF is the same on any paper: nothing to lay out again.
            callback.onLayoutFinished(info, false)
        }

        override fun onWrite(pages: Array<out PageRange>?, to: ParcelFileDescriptor, cancel: CancellationSignal?, callback: WriteResultCallback) {
            try {
                FileOutputStream(to.fileDescriptor).use { it.write(pdf) }
                callback.onWriteFinished(arrayOf(PageRange.ALL_PAGES))
            } catch (e: IOException) {
                callback.onWriteFailed(e.message)
            }
        }
    }
}
