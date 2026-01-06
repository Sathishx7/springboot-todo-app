package com.example.sathish.controller;

import com.example.sathish.models.User;
import com.example.sathish.repository.UserRepository;
import com.example.sathish.service.UserService;
import com.example.sathish.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
public class AuthController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @PostMapping("/register")
    public ResponseEntity<String> registerUser(@RequestBody Map<String,String> body) {
        String email = body.get("email");
        String password = body.get("password");

        if(userRepository.findByEmail(email).isPresent()) {
            return new ResponseEntity<>("Email already exists", HttpStatus.CONFLICT);
        }

        String encodedPassword = passwordEncoder.encode(password);

        userService.createUser(User.builder().email(email).password(encodedPassword).build());
            return new ResponseEntity<>("Successfully Registered", HttpStatus.CREATED);
        }
        @PostMapping("/login")
        public ResponseEntity<?> loginUser(@RequestBody Map<String, String> body){
            String email = body.get("email");
            String password =body.get("password");

            var userOptional=userRepository.findByEmail(email);
            if(userOptional.isEmpty()){
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email");
            }

            var user= userOptional.get();
            if(!passwordEncoder.matches(password, user.getPassword())){
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid email or password");
            }

            String token =jwtUtil.generateToken(email);
            return ResponseEntity.ok(Map.of("token", token));
    }
}