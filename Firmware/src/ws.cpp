#include <Arduino.h>
#include <ESPAsyncWebServer.h>
#include "telemetry.h"
#include "maps.h"

extern AsyncWebSocket ws;

void wsBroadcastTask(void *pv) {
    char json[384];

    while (true) {
        if (ws.count() > 0) {
            snprintf(json, sizeof(json),
            "{"
            "\"thr_in\":%.3f,"
            "\"thr_out\":%.3f,"
            "\"temp\":%.2f,"
            "\"current\":%.2f,"
            "\"limit\":%.3f,"
            "\"override\":%d,"
            "\"override_raw\":%d,"
            "\"tempY\":[%.3f,%.3f,%.3f,%.3f,%.3f],"
            "\"currY\":[%.3f,%.3f,%.3f,%.3f,%.3f]"
            "}",
            telemetry.thr_in_volts,
            telemetry.thr_out_volts,
            telemetry.temp,
            telemetry.current,
            telemetry.limit,
            telemetry.override_active ? 1 : 0,
            telemetry.override_raw,
            tempY[0], tempY[1], tempY[2], tempY[3], tempY[4],
            currY[0], currY[1], currY[2], currY[3], currY[4]
            );
            ws.textAll(json);
        }

        ws.cleanupClients();
        vTaskDelay(pdMS_TO_TICKS(100)); // 10Hz is plenty for the UI
    }
}
