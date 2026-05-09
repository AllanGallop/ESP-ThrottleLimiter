// web.cpp
#include <Arduino.h>
#include <ESPAsyncWebServer.h>
#include <LittleFS.h>
#include "telemetry.h"
#include "maps.h"

AsyncWebServer server(80);
AsyncWebSocket ws("/ws");

void onWsEvent(AsyncWebSocket *server,
               AsyncWebSocketClient *client,
               AwsEventType type,
               void *arg,
               uint8_t *data,
               size_t len) {

    if (type != WS_EVT_DATA) return;

    AwsFrameInfo *info = (AwsFrameInfo*)arg;
    if (!info->final || info->index != 0 || info->opcode != WS_TEXT) return;

    char msg[512];
    if (len >= sizeof(msg)) return;

    memcpy(msg, data, len);
    msg[len] = 0;

    StaticJsonDocument<512> doc;
    if (deserializeJson(doc, msg)) return;

    const char* msgType = doc["type"] | "";

    if (strcmp(msgType, "map") == 0) {
        for (int i = 0; i < 5; i++) {
            if (!doc["tempY"][i].isNull()) map_setTempPoint(i, doc["tempY"][i]);
            if (!doc["currY"][i].isNull()) map_setCurrPoint(i, doc["currY"][i]);
        }
    }

    if (strcmp(msgType, "save") == 0) {
        map_save();
        Serial.println("Maps saved");
    }
}

void web_init() {
    if (!LittleFS.begin(true)) {
        Serial.println("LittleFS mount failed");
    } else {
        Serial.println("LittleFS mounted");
    }

    ws.onEvent(onWsEvent);
    server.addHandler(&ws);

    server.on("/generate_204", HTTP_GET, [](AsyncWebServerRequest *req){ req->redirect("/"); });
    server.on("/hotspot-detect.html", HTTP_GET, [](AsyncWebServerRequest *req){ req->redirect("/"); });
    server.on("/connecttest.txt", HTTP_GET, [](AsyncWebServerRequest *req){ req->redirect("/"); });
    server.on("/fwlink", HTTP_GET, [](AsyncWebServerRequest *req){ req->redirect("/"); });

    server.serveStatic("/", LittleFS, "/").setDefaultFile("index.html");

    server.onNotFound([](AsyncWebServerRequest *req){
        req->redirect("/");
    });

    server.begin();
    Serial.println("Web server started");
}
