package com.mhl.music;

import static org.junit.Assert.assertArrayEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.util.Arrays;
import java.util.List;
import org.junit.Test;

public class YtDlpPluginTest {

    @Test
    public void fallbackPlanStartsWithDefaultAndCoversAndroidClients() {
        String[] plan = YtDlpPlugin.getClientFallbackPlan(true);
        assertTrue(plan.length >= 3);
        assertNull(plan[0]);

        List<String> clients = Arrays.asList(plan);
        assertTrue(clients.contains("android_sdkless"));
        assertTrue(clients.contains("android_creator"));
        assertFalse(clients.contains("android,web"));
    }

    @Test
    public void nonYouTubeUrlUsesSingleDefaultAttempt() {
        assertArrayEquals(new String[] { null }, YtDlpPlugin.getClientFallbackPlan(false));
    }

    @Test
    public void detectsSabrAndFormatErrorsAsRetryableAndOutdated() {
        String sabrError =
            "WARNING: [youtube] HaEYUJ2aRHs: Some android client https formats have been skipped "
            + "as they are missing a URL. YouTube may have enabled the SABR-only streaming "
            + "experiment for the current session.\n"
            + "WARNING: Only images are available for download. use --list-formats to see them\n"
            + "ERROR: [youtube] HaEYUJ2aRHs: Requested format is not available.";

        assertTrue(YtDlpPlugin.isRetryableClientError(sabrError));
        assertTrue(YtDlpPlugin.isOutdatedYtDlpError(sabrError));

        assertTrue(YtDlpPlugin.isRetryableClientError("HTTP Error 403: Forbidden"));
        assertTrue(YtDlpPlugin.isOutdatedYtDlpError("HTTP Error 403: Forbidden"));

        assertTrue(YtDlpPlugin.isRetryableClientError("android_vr client https formats require a GVS PO Token"));
        assertTrue(YtDlpPlugin.isOutdatedYtDlpError("android_vr client https formats require a GVS PO Token"));

        assertTrue(YtDlpPlugin.isRetryableClientError("n challenge solving failed"));
        assertTrue(YtDlpPlugin.isOutdatedYtDlpError("n challenge solving failed"));

        assertFalse(YtDlpPlugin.isRetryableClientError("No space left on device"));
        assertFalse(YtDlpPlugin.isOutdatedYtDlpError("No space left on device"));
        assertFalse(YtDlpPlugin.isRetryableClientError(""));
        assertFalse(YtDlpPlugin.isRetryableClientError(null));
    }
}
