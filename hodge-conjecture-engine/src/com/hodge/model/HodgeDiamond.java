package com.hodge.model;

import java.util.Arrays;

/**
 * Representation of the Hodge Diamond of a smooth complex projective manifold X of complex dimension n.
 *
 * Hodge numbers h^{p,q} = dim_C H^{p,q}(X) satisfy:
 *   - h^{p,q} = h^{q,p} (Kähler / Hodge symmetry)
 *   - h^{p,q} = h^{n-p, n-q} (Serre duality)
 *   - b_k = sum_{p+q=k} h^{p,q} (de Rham Betti numbers)
 */
public final class HodgeDiamond {
    private final String name;
    private final int n; // complex dimension
    private final int[][] h; // h[p][q] for 0 <= p,q <= n

    public HodgeDiamond(String name, int dimension, int[][] numbers) {
        this.name = name;
        this.n = dimension;
        this.h = new int[n + 1][n + 1];
        for (int p = 0; p <= n; p++) {
            System.arraycopy(numbers[p], 0, this.h[p], 0, n + 1);
        }
        validateSymmetries();
    }

    private void validateSymmetries() {
        for (int p = 0; p <= n; p++) {
            for (int q = 0; q <= n; q++) {
                if (h[p][q] != h[q][p]) {
                    throw new IllegalArgumentException(
                        String.format("Hodge symmetry violated: h^{%d,%d}=%d != h^{%d,%d}=%d",
                            p, q, h[p][q], q, p, h[q][p]));
                }
                if (h[p][q] != h[n - p][n - q]) {
                    throw new IllegalArgumentException(
                        String.format("Serre duality violated: h^{%d,%d}=%d != h^{%d,%d}=%d",
                            p, q, h[p][q], n - p, n - q, h[n - p][n - q]));
                }
            }
        }
    }

    public String getName() { return name; }
    public int getDimension() { return n; }

    public int get(int p, int q) {
        if (p < 0 || p > n || q < 0 || q > n) return 0;
        return h[p][q];
    }

    public int getBetti(int k) {
        if (k < 0 || k > 2 * n) return 0;
        int sum = 0;
        for (int p = 0; p <= n; p++) {
            int q = k - p;
            if (q >= 0 && q <= n) {
                sum += h[p][q];
            }
        }
        return sum;
    }

    public int getEulerCharacteristic() {
        int chi = 0;
        for (int k = 0; k <= 2 * n; k++) {
            int sign = (k % 2 == 0) ? 1 : -1;
            chi += sign * getBetti(k);
        }
        return chi;
    }

    public int getHodgeDimension(int p) {
        return h[p][p];
    }

    // --- Standard Archetypes ---

    public static HodgeDiamond projectiveSpace(int n) {
        int[][] d = new int[n + 1][n + 1];
        for (int i = 0; i <= n; i++) {
            d[i][i] = 1;
        }
        return new HodgeDiamond("Complex Projective Space P^" + n, n, d);
    }

    public static HodgeDiamond complexTorus2D() {
        // Abelian Surface (dim 2): b1=4, b2=6 (h20=1, h11=4, h02=1)
        int[][] d = {
            { 1, 2, 1 },
            { 2, 4, 2 },
            { 1, 2, 1 }
        };
        return new HodgeDiamond("Abelian Surface (2-Torus)", 2, d);
    }

    public static HodgeDiamond k3Surface() {
        // K3 Surface (dim 2): h00=1, h11=20, h20=h02=1, h10=h01=0, b2=22
        int[][] d = {
            { 1,  0, 1 },
            { 0, 20, 0 },
            { 1,  0, 1 }
        };
        return new HodgeDiamond("K3 Surface", 2, d);
    }

    public static HodgeDiamond calabiYauQuintic3Fold() {
        // Quintic in P^4 (dim 3): h00=1, h11=1, h21=101, h12=101, h30=1, h03=1, h22=1, h33=1
        // Euler char = 2*(1 - 101) = -200
        int[][] d = {
            { 1, 0,   0,   1 },
            { 0, 1,   101, 0 },
            { 0, 101, 1,   0 },
            { 1, 0,   0,   1 }
        };
        return new HodgeDiamond("Calabi-Yau 3-Fold (Quintic Threefold)", 3, d);
    }

    public String renderAsciiDiamond() {
        StringBuilder sb = new StringBuilder();
        sb.append(String.format("=== Hodge Diamond: %s (dim=%d, chi=%d) ===\n", name, n, getEulerCharacteristic()));

        for (int k = 0; k <= 2 * n; k++) {
            int indent = Math.abs(n - k) * 4;
            sb.append(" ".repeat(indent));
            for (int p = 0; p <= n; p++) {
                int q = k - p;
                if (q >= 0 && q <= n) {
                    sb.append(String.format("%4d", h[p][q]));
                }
            }
            sb.append(String.format("    -> b_%d = %d\n", k, getBetti(k)));
        }
        return sb.toString();
    }
}
