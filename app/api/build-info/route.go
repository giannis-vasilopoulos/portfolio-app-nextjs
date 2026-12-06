// Package route serves GET /api/build-info: public metadata about the running deployment, for
// the "Under the hood" panel. Experimental Go route handler (ADR-0008). Only known-safe Vercel
// system variables go out, never the raw environment.
package route

import (
	"encoding/json"
	"net/http"
	"os"
	"runtime"
)

type buildInfo struct {
	Commit    string `json:"commit"`
	Env       string `json:"env"`
	Region    string `json:"region"`
	GoVersion string `json:"goVersion"`
}

func GET(w http.ResponseWriter, r *http.Request) {
	commit := os.Getenv("VERCEL_GIT_COMMIT_SHA")
	if len(commit) > 7 {
		commit = commit[:7]
	}
	info := buildInfo{
		Commit:    orDefault(commit, "local"),
		Env:       orDefault(os.Getenv("VERCEL_ENV"), "development"),
		Region:    orDefault(os.Getenv("VERCEL_REGION"), "local"),
		GoVersion: runtime.Version(),
	}

	w.Header().Set("Content-Type", "application/json")
	// The values change only with a new deployment, which purges Vercel's CDN cache.
	w.Header().Set("Cache-Control", "public, s-maxage=3600")
	_ = json.NewEncoder(w).Encode(info)
}

func orDefault(value, fallback string) string {
	if value == "" {
		return fallback
	}
	return value
}
