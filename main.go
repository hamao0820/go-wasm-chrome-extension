package main

import "fmt"

//go:wasmexport add
func Add(a, b int32) int32 {
	return a + b
}

func main() {
	fmt.Println("WASM module loaded")
}
