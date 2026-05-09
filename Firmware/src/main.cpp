#include <Arduino.h>
#include <WiFi.h>
#include <DNSServer.h>
#include "telemetry.h"
#include "maps.h"

extern void io_init();
extern void sensors_init();
extern void web_init();
extern void controlTask(void *);
extern void wsBroadcastTask(void *);

const char* ssid = "ThrottleLimiter"; // AP SSID
const char* password = "password"; // AP password

DNSServer dnsServer;
const byte DNS_PORT = 53;

void dnsTask(void *pv) {
    while (true) {
        dnsServer.processNextRequest();
        vTaskDelay(1);
    }
}

void setupWifi() {
    WiFi.mode(WIFI_AP);
    WiFi.softAP(ssid, password);

    IPAddress IP = WiFi.softAPIP();

    Serial.print("AP IP: ");
    Serial.println(IP);

    dnsServer.start(DNS_PORT, "*", IP);
}


void setup() {
    Serial.begin(115200);
    delay(1000);
    Serial.println("BOOT");

    io_init();
    sensors_init();
    setupWifi();
    map_load();
    web_init();

    xTaskCreatePinnedToCore(
        wsBroadcastTask,
        "ws",
        8192,
        NULL,
        2,
        NULL,
        1
    );

    xTaskCreatePinnedToCore(
        dnsTask,
        "dns",
        4096,
        NULL,
        1,
        NULL,
        1
    );

    xTaskCreatePinnedToCore(
        controlTask,
        "control",
        4096,
        NULL,
        3,
        NULL,
        1   // core 1 = real-time
    );
}

void loop() {
    delay(1000); // nothing here
}