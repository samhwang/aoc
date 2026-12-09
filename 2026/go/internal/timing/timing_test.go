package timing

import "testing"

func TestTimingRunsCallback(t *testing.T) {
	ran := false
	Timing("test", func() { ran = true })
	if !ran {
		t.Fatal("callback did not run")
	}
}
