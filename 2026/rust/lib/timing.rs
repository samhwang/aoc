use std::time::Instant;

pub fn timing<T>(label: &str, f: impl FnOnce() -> T) -> T {
    let start = Instant::now();
    let result = f();
    println!("{label}: {:?}", start.elapsed());
    result
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn returns_callback_result() {
        assert_eq!(timing("test", || 42), 42);
    }
}
