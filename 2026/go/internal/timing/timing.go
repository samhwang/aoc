package timing

import (
	"fmt"
	"time"
)

func Timing(label string, fn func()) {
	start := time.Now()
	fn()
	fmt.Printf("%s: %s\n", label, time.Since(start))
}
