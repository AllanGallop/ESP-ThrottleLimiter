// sensors.cpp
#include <Wire.h>
#include <Adafruit_ADS1X15.h>
#include "pins.h"

Adafruit_ADS1115 ads;

bool adsOk = false;

void sensors_init() {
    Wire.begin(I2C_SDA, I2C_SCL);
    Wire.setTimeOut(50);

    adsOk = ads.begin();

    Serial.println(adsOk ? "ADS1115 OK" : "ADS1115 NOT FOUND");
}

float voltageToResistance(float v) {
    const float Rpull = 1000.0f;
    const float Vcc = 3.3f;

    return (v * Rpull) / (Vcc - v);
}

float resistanceToTemp(float R) {
    return (R / 1000.0f - 1.0f) / 0.00385f;
}

// AIN2 = PT1000
float readTemp() {
    if (!adsOk) return 25.0f;
    int16_t raw = ads.readADC_SingleEnded(2);
    float volts = raw * 0.1875f / 1000.0f;

    float R = voltageToResistance(volts);
    return resistanceToTemp(R);
}

// AIN0 - AIN1 = current
float readCurrent() {
    if (!adsOk) return 0.0f;
    int16_t raw = ads.readADC_Differential_0_1();
    float volts = raw * 0.1875f / 1000.0f;

    // TODO: scale for your sensor
    return volts * 50.0f; // placeholder
}