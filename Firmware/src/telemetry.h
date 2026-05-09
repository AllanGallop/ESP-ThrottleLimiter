// telemetry.h
#pragma once

struct Telemetry {
    float thr_in_volts;
    float thr_out_volts;
    float temp;
    float current;
    float limit;
    bool override_active;
    int override_raw;
};


extern Telemetry telemetry;