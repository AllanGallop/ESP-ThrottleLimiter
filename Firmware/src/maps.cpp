#include "maps.h"
#include <math.h>
#include <Preferences.h>

Preferences prefs;

// breakpoints
float tempX[5] = {25, 50, 70, 85, 100};
float tempY[5] = {1, 1, 0.8, 0.5, 0};

float currX[5] = {0, 50, 80, 100, 120};
float currY[5] = {1, 1, 0.7, 0.3, 0};

float interp(float x, float *xs, float *ys, int n) {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n-1]) return ys[n-1];

    for (int i = 0; i < n-1; i++) {
        if (x >= xs[i] && x <= xs[i+1]) {
            float t = (x - xs[i]) / (xs[i+1] - xs[i]);
            return ys[i] + t * (ys[i+1] - ys[i]);
        }
    }
    return 1.0f;
}

float mapLimiter(float temp, float current) {
    float lt = interp(temp, tempX, tempY, 5);
    float lc = interp(current, currX, currY, 5);
    return lt * lc;
}

void map_save() {
    prefs.begin("map", false);

    prefs.putBytes("tempY", tempY, sizeof(tempY));
    prefs.putBytes("currY", currY, sizeof(currY));

    prefs.end();
}

void map_load() {
    prefs.begin("map", true);

    if (prefs.isKey("tempY")) {
        prefs.getBytes("tempY", tempY, sizeof(tempY));
    }

    if (prefs.isKey("currY")) {
        prefs.getBytes("currY", currY, sizeof(currY));
    }

    prefs.end();
}

void map_setTempPoint(int i, float v) {
    if (i < 0 || i >= 5) return;
    tempY[i] = constrain(v, 0.0f, 1.0f);
}

void map_setCurrPoint(int i, float v) {
    if (i < 0 || i >= 5) return;
    currY[i] = constrain(v, 0.0f, 1.0f);
}