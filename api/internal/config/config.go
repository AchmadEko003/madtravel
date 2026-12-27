package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	Port        string
	DatabaseUrl string
}

func load() *Config {
	if err := godotenv.Load(); err != nil {
		log.Println("Required .env file")
	}

	return &Config{
		Port:        getEnv("PORT", "8080"),
		DatabaseUrl: mustGetEnv("DBURL"),
	}
}

func getEnv(key, fallback string) string {
	if val := os.Getenv(key); val != "" {
		return val
	}

	return fallback
}

func mustGetEnv(key string) string {
	val := os.Getenv(key)

	if val == "" {
		log.Fatalf("environment variable %s required.", key)
	}

	return val
}
