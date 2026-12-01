package com.hodge.math;

import java.math.BigInteger;
import java.util.Objects;

/**
 * Exact rational number Q = num / den with sign in numerator and reduced form.
 * Fundamental for Hodge Conjecture calculations: H^{2p}(X, Q) requires exact rational scalars.
 */
public final class Rational implements Comparable<Rational> {
    public static final Rational ZERO = new Rational(BigInteger.ZERO, BigInteger.ONE);
    public static final Rational ONE = new Rational(BigInteger.ONE, BigInteger.ONE);
    public static final Rational MINUS_ONE = new Rational(BigInteger.valueOf(-1), BigInteger.ONE);

    private final BigInteger num;
    private final BigInteger den;

    public Rational(long n) {
        this(BigInteger.valueOf(n), BigInteger.ONE);
    }

    public Rational(long n, long d) {
        this(BigInteger.valueOf(n), BigInteger.valueOf(d));
    }

    public Rational(BigInteger n, BigInteger d) {
        if (d.signum() == 0) {
            throw new ArithmeticException("Division by zero in Rational denominator");
        }
        if (n.signum() == 0) {
            this.num = BigInteger.ZERO;
            this.den = BigInteger.ONE;
            return;
        }

        BigInteger gcd = n.gcd(d);
        BigInteger numTemp = n.divide(gcd);
        BigInteger denTemp = d.divide(gcd);

        if (denTemp.signum() < 0) {
            numTemp = numTemp.negate();
            denTemp = denTemp.negate();
        }
        this.num = numTemp;
        this.den = denTemp;
    }

    public static Rational of(long n, long d) {
        return new Rational(n, d);
    }

    public static Rational of(long n) {
        return new Rational(n);
    }

    public BigInteger getNumerator() { return num; }
    public BigInteger getDenominator() { return den; }

    public Rational add(Rational other) {
        BigInteger n = this.num.multiply(other.den).add(other.num.multiply(this.den));
        BigInteger d = this.den.multiply(other.den);
        return new Rational(n, d);
    }

    public Rational subtract(Rational other) {
        BigInteger n = this.num.multiply(other.den).subtract(other.num.multiply(this.den));
        BigInteger d = this.den.multiply(other.den);
        return new Rational(n, d);
    }

    public Rational multiply(Rational other) {
        return new Rational(this.num.multiply(other.num), this.den.multiply(other.den));
    }

    public Rational divide(Rational other) {
        if (other.isZero()) throw new ArithmeticException("Division by zero");
        return new Rational(this.num.multiply(other.den), this.den.multiply(other.num));
    }

    public Rational negate() {
        return new Rational(this.num.negate(), this.den);
    }

    public Rational reciprocal() {
        if (isZero()) throw new ArithmeticException("Zero has no reciprocal");
        return new Rational(this.den, this.num);
    }

    public boolean isZero() {
        return num.signum() == 0;
    }

    public boolean isOne() {
        return num.equals(BigInteger.ONE) && den.equals(BigInteger.ONE);
    }

    public double doubleValue() {
        return num.doubleValue() / den.doubleValue();
    }

    @Override
    public int compareTo(Rational o) {
        return this.num.multiply(o.den).compareTo(o.num.multiply(this.den));
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Rational rational)) return false;
        return num.equals(rational.num) && den.equals(rational.den);
    }

    @Override
    public int hashCode() {
        return Objects.hash(num, den);
    }

    @Override
    public String toString() {
        if (den.equals(BigInteger.ONE)) return num.toString();
        return num + "/" + den;
    }
}
