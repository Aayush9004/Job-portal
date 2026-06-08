package com.microcoder.jobportal.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class healtCheck {

    @GetMapping("/health-Check")
    public String health(){
        return "ok";
    }

}
