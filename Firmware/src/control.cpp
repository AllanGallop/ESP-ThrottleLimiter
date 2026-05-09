// control.cpp
#include <Arduino.h>
#include "io.h"
#include "pins.h"
#include "telemetry.h"
#include "maps.h"

extern float readThrottle();
extern float readTemp();
extern float readCurrent();
extern void writeThrottle(float);

extern float tempX[], tempY[], currX[], currY[];
extern float interp(float, float*, float*, int);

void controlTask(void *pv) {
    float prevOut = 0;

    while (true) {
        int rawOverride = digitalRead(PIN_OVERRIDE_SW);
        bool override = rawOverride == LOW;

        digitalWrite(PIN_OVERRIDE_LED, override);

        float thr = readThrottle();
        float temp = readTemp();
        float curr = readCurrent();

        float lt = interp(temp, tempX, tempY, 5);
        float lc = interp(curr, currX, currY, 5);

        float limit = min(lt, lc);

        if (limit < 1.0f) {
            digitalWrite(PIN_LIMIT_LED, HIGH);
        } else {
            digitalWrite(PIN_LIMIT_LED, LOW);
        }

        if (override) {
            limit = 1.0f;
        }

        float out = min(thr, limit);

        // simple slew
        float rate = 0.02;
        if (out > prevOut) out = min(out, prevOut + rate);
        else out = max(out, prevOut - rate);

        writeThrottle(out);

        prevOut = out;

        telemetry.thr_in_volts = thr * 5.0f;
        telemetry.thr_out_volts = out * 5.0f;
        telemetry.temp = temp;
        telemetry.current = curr;
        telemetry.limit = limit;
        telemetry.override_raw = rawOverride;
        telemetry.override_active = override;

        vTaskDelay(pdMS_TO_TICKS(2)); // 500 Hz
    }
}