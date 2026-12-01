package com.hodge.math;

public final class Complex {
    public static final Complex ZERO = new Complex(0, 0);
    public static final Complex ONE = new Complex(1, 0);
    public static final Complex I = new Complex(0, 1);

    private final double re;
    private final double im;

    public Complex(double re, double im) {
        this.re = re;
        this.im = im;
    }

    public static Complex of(double re, double im) {
        return new Complex(re, im);
    }

    public static Complex real(double re) {
        return new Complex(re, 0);
    }

    public double re() { return re; }
    public double im() { return im; }

    public Complex add(Complex b) {
        return new Complex(this.re + b.re, this.im + b.im);
    }

    public Complex subtract(Complex b) {
        return new Complex(this.re - b.re, this.im - b.im);
    }

    public Complex multiply(Complex b) {
        return new Complex(this.re * b.re - this.im * b.im, this.re * b.im + this.im * b.re);
    }

    public Complex multiply(double scalar) {
        return new Complex(this.re * scalar, this.im * scalar);
    }

    public Complex conjugate() {
        return new Complex(this.re, -this.im);
    }

    public double abs() {
        return Math.hypot(re, im);
    }

    public double absSq() {
        return re * re + im * im;
    }

    public Complex divide(Complex b) {
        double d = b.re * b.re + b.im * b.im;
        if (d == 0) throw new ArithmeticException("Division by zero in Complex");
        return new Complex((this.re * b.re + this.im * b.im) / d, (this.im * b.re - this.re * b.im) / d);
    }

    public boolean isApproximatelyReal(double eps) {
        return Math.abs(im) < eps;
    }

    public boolean isApproximatelyRational(double eps, long maxDen) {
        if (!isApproximatelyReal(eps)) return false;
        double val = re;
        for (long d = 1; d <= maxDen; d++) {
            double n = Math.round(val * d);
            if (Math.abs(val - n / d) < eps) return true;
        }
        return false;
    }

    @Override
    public String toString() {
        if (Math.abs(im) < 1e-12) return String.format("%.4f", re);
        if (Math.abs(re) < 1e-12) return String.format("%.4fi", im);
        return String.format("%.4f %s %.4fi", re, (im >= 0 ? "+" : "-"), Math.abs(im));
    }
}
