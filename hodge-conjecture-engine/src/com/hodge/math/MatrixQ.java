package com.hodge.math;

import java.util.Arrays;

/**
 * Matrix over the field of rational numbers Q.
 * Provides exact Gaussian elimination, rank computation, and linear system solving (A * x = b).
 */
public final class MatrixQ {
    private final int rows;
    private final int cols;
    private final Rational[][] data;

    public MatrixQ(int rows, int cols) {
        this.rows = rows;
        this.cols = cols;
        this.data = new Rational[rows][cols];
        for (int i = 0; i < rows; i++) {
            for (int j = 0; j < cols; j++) {
                this.data[i][j] = Rational.ZERO;
            }
        }
    }

    public static MatrixQ fromArray(long[][] array) {
        int r = array.length;
        int c = array[0].length;
        MatrixQ m = new MatrixQ(r, c);
        for (int i = 0; i < r; i++) {
            for (int j = 0; j < c; j++) {
                m.data[i][j] = Rational.of(array[i][j]);
            }
        }
        return m;
    }

    public static MatrixQ fromRationals(Rational[][] r) {
        int rows = r.length;
        int cols = r[0].length;
        MatrixQ m = new MatrixQ(rows, cols);
        for (int i = 0; i < rows; i++) {
            System.arraycopy(r[i], 0, m.data[i], 0, cols);
        }
        return m;
    }

    public int getRows() { return rows; }
    public int getCols() { return cols; }

    public Rational get(int r, int c) {
        return data[r][c];
    }

    public void set(int r, int c, Rational val) {
        data[r][c] = val;
    }

    public MatrixQ copy() {
        MatrixQ cp = new MatrixQ(rows, cols);
        for (int i = 0; i < rows; i++) {
            System.arraycopy(this.data[i], 0, cp.data[i], 0, cols);
        }
        return cp;
    }

    /**
     * Solves the linear system A * x = b over Q.
     * @param b the right-hand vector of size 'rows'
     * @return Rational[] solution vector of size 'cols', or null if system is inconsistent.
     */
    public Rational[] solve(Rational[] b) {
        if (b.length != rows) {
            throw new IllegalArgumentException("Vector length must match rows count");
        }

        // Augmented matrix [A | b]
        Rational[][] aug = new Rational[rows][cols + 1];
        for (int i = 0; i < rows; i++) {
            System.arraycopy(this.data[i], 0, aug[i], 0, cols);
            aug[i][cols] = b[i];
        }

        int lead = 0;
        for (int r = 0; r < rows && lead < cols; r++) {
            int pivot = r;
            while (aug[pivot][lead].isZero()) {
                pivot++;
                if (pivot == rows) {
                    pivot = r;
                    lead++;
                    if (lead == cols) break;
                }
            }
            if (lead == cols) break;

            // Swap rows
            Rational[] temp = aug[r];
            aug[r] = aug[pivot];
            aug[pivot] = temp;

            // Normalize pivot row
            Rational lv = aug[r][lead];
            for (int j = 0; j <= cols; j++) {
                aug[r][j] = aug[r][j].divide(lv);
            }

            // Eliminate column in other rows
            for (int i = 0; i < rows; i++) {
                if (i != r && !aug[i][lead].isZero()) {
                    Rational factor = aug[i][lead];
                    for (int j = 0; j <= cols; j++) {
                        aug[i][j] = aug[i][j].subtract(factor.multiply(aug[r][j]));
                    }
                }
            }
            lead++;
        }

        // Check for inconsistency (0 = non-zero on augmented column)
        for (int i = 0; i < rows; i++) {
            boolean allZeroA = true;
            for (int j = 0; j < cols; j++) {
                if (!aug[i][j].isZero()) {
                    allZeroA = false;
                    break;
                }
            }
            if (allZeroA && !aug[i][cols].isZero()) {
                return null; // Inconsistent system
            }
        }

        // Extract a particular solution
        Rational[] x = new Rational[cols];
        Arrays.fill(x, Rational.ZERO);

        for (int i = 0; i < rows; i++) {
            int leadCol = -1;
            for (int j = 0; j < cols; j++) {
                if (aug[i][j].isOne()) {
                    leadCol = j;
                    break;
                }
            }
            if (leadCol != -1) {
                x[leadCol] = aug[i][cols];
            }
        }

        return x;
    }

    public int rank() {
        MatrixQ m = this.copy();
        int rank = 0;
        int lead = 0;
        for (int r = 0; r < rows && lead < cols; r++) {
            int pivot = r;
            while (m.data[pivot][lead].isZero()) {
                pivot++;
                if (pivot == rows) {
                    pivot = r;
                    lead++;
                    if (lead == cols) return rank;
                }
            }
            Rational[] t = m.data[r];
            m.data[r] = m.data[pivot];
            m.data[pivot] = t;

            Rational pVal = m.data[r][lead];
            for (int j = 0; j < cols; j++) {
                m.data[r][j] = m.data[r][j].divide(pVal);
            }

            for (int i = 0; i < rows; i++) {
                if (i != r && !m.data[i][lead].isZero()) {
                    Rational factor = m.data[i][lead];
                    for (int j = 0; j < cols; j++) {
                        m.data[i][j] = m.data[i][j].subtract(factor.multiply(m.data[r][j]));
                    }
                }
            }
            rank++;
            lead++;
        }
        return rank;
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < rows; i++) {
            sb.append("[ ");
            for (int j = 0; j < cols; j++) {
                sb.append(String.format("%8s ", data[i][j].toString()));
            }
            sb.append("]\n");
        }
        return sb.toString();
    }
}
