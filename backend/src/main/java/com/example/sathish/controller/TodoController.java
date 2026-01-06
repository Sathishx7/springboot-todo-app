package com.example.sathish.controller;

import com.example.sathish.service.TodoService;
import com.example.sathish.models.Todo;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/todo")
@Slf4j
public class TodoController {
    @Autowired
    private TodoService todoService;

    //path variable
    @GetMapping("/{id}")
    ResponseEntity<Todo> getTodoById(@PathVariable long id){
        try{
            Todo createdTodo= todoService.getTodoById(id);
            return new ResponseEntity<>(createdTodo,HttpStatus.OK);
        }catch (RuntimeException exception){
            log.info("Error");
            log.warn("");
            log.error("",exception);
            return new ResponseEntity<>(null,HttpStatus.NOT_FOUND);
        }
    }

    @GetMapping("/all")
    ResponseEntity<List<Todo>> getTodos(){
        return new ResponseEntity<List<Todo>>(todoService.getTodos(), HttpStatus.OK);
    }

    @GetMapping("/page")
    ResponseEntity<Page<Todo>> getTodoPage(@RequestParam int page,@RequestParam int size){
        return new ResponseEntity<>(todoService.getAllpages(page,size),HttpStatus.OK);
    }

    @PostMapping("/write")
    ResponseEntity<Todo> createUser(@RequestBody Todo todo){
        Todo createdTodo=todoService.createTodo(todo);
        return new ResponseEntity<>(createdTodo,HttpStatus.CREATED);
    }

    @PutMapping("update")
    ResponseEntity<Todo> updateTodoById(@RequestBody Todo todo){
       return new ResponseEntity<>(todoService.updateTodo(todo),HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    void deleteTodoById(@PathVariable long id){
        todoService.deleteTodoById(id);
    }
}
