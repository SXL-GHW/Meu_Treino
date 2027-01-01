import java.awt.AlphaComposite;
import java.awt.BasicStroke;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.geom.Ellipse2D;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.imageio.ImageIO;

/** Applies the existing Meu Treino PWA branding to the generated Capacitor Android project. */
public final class PrepareAndroidIcons {
    private static final Color BRAND_BACKGROUND = new Color(0x11, 0x15, 0x1D);
    private static final String ANDROID_RES = "android/app/src/main/res";

    public static void main(String[] args) throws Exception {
        Path root = Path.of("").toAbsolutePath();
        Path resRoot = root.resolve(ANDROID_RES);
        Path iconPath = root.resolve("assets/icon-512.png");
        Path monochromePath = root.resolve("assets/icon-monochrome-512.png");
        if (!Files.isDirectory(resRoot)) throw new IOException("Projeto Android não encontrado: " + resRoot);
        if (!Files.isRegularFile(iconPath) || !Files.isRegularFile(monochromePath)) {
            throw new IOException("Ícones oficiais ausentes em assets/.");
        }

        BufferedImage appIcon = ImageIO.read(iconPath.toFile());
        BufferedImage monoIcon = ImageIO.read(monochromePath.toFile());
        if (appIcon == null || monoIcon == null) throw new IOException("Não foi possível ler os PNGs da identidade visual.");

        String[] densities = {"mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"};
        int[] legacyDp = {48, 72, 96, 144, 192};
        int[] adaptiveSizes = {108, 162, 216, 324, 432};
        for (int i = 0; i < densities.length; i++) {
            Path folder = resRoot.resolve("mipmap-" + densities[i]);
            Files.createDirectories(folder);
            writePng(folder.resolve("ic_launcher.png"), renderSquareIcon(appIcon, legacyDp[i]));
            writePng(folder.resolve("ic_launcher_round.png"), renderRoundIcon(appIcon, legacyDp[i]));
            writePng(folder.resolve("ic_launcher_foreground.png"), renderAdaptiveForeground(monoIcon, adaptiveSizes[i]));
        }

        Path values = resRoot.resolve("values");
        Files.createDirectories(values);
        Files.writeString(values.resolve("ic_launcher_background.xml"), """
                <?xml version="1.0" encoding="utf-8"?>
                <resources>
                    <color name="ic_launcher_background">#11151D</color>
                </resources>
                """);

        Path adaptiveV33 = resRoot.resolve("mipmap-anydpi-v33");
        Files.createDirectories(adaptiveV33);
        String adaptiveXml = """
                <?xml version="1.0" encoding="utf-8"?>
                <adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
                    <background android:drawable="@color/ic_launcher_background"/>
                    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
                    <monochrome android:drawable="@mipmap/ic_launcher_foreground"/>
                </adaptive-icon>
                """;
        Files.writeString(adaptiveV33.resolve("ic_launcher.xml"), adaptiveXml);
        Files.writeString(adaptiveV33.resolve("ic_launcher_round.xml"), adaptiveXml);

        int splashCount = 0;
        try (var paths = Files.walk(resRoot)) {
            for (Path splash : paths.filter(p -> p.getFileName().toString().equals("splash.png")).toList()) {
                BufferedImage existing = ImageIO.read(splash.toFile());
                if (existing == null) continue;
                writePng(splash, renderSplash(extractSplashMark(appIcon), existing.getWidth(), existing.getHeight()));
                splashCount++;
            }
        }

        Path wearIconDir = root.resolve("android/wear/src/main/res/mipmap-nodpi");
        Files.createDirectories(wearIconDir);
        BufferedImage wearIcon = renderWearLauncherIcon(monoIcon, 512);
        writePng(wearIconDir.resolve("ic_launcher.png"), wearIcon);
        writePng(wearIconDir.resolve("ic_launcher_round.png"), wearIcon);

        Path wearNotificationDir = root.resolve("android/wear/src/main/res/drawable-nodpi");
        Files.createDirectories(wearNotificationDir);
        writePng(wearNotificationDir.resolve("ic_stat_meutreino.png"), renderNotificationIcon(monoIcon, 96));
        // Android 12+ Wear splash uses the dedicated monochrome mark, enlarged and cropped to visible pixels.
        writePng(wearNotificationDir.resolve("splash_mark.png"), renderWatchSplashMark(monoIcon, 512));

        System.out.println("Ícones Meu Treino aplicados nas densidades Android.");
        System.out.println("Ícone adaptativo e monocromático Android 13+ configurados.");
        System.out.println("Telas de abertura atualizadas: " + splashCount);
    }

    private static BufferedImage renderNotificationIcon(BufferedImage monochromeIcon, int size) {
        // Android status bar and Wear Ongoing Activity icons must be a white mark on transparency.
        BufferedImage out = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        g.setComposite(AlphaComposite.Src);
        g.setColor(new Color(0, 0, 0, 0));
        g.fillRect(0, 0, size, size);
        g.setComposite(AlphaComposite.SrcOver);
        int imageSize = (int) Math.round(size * 0.82);
        int offset = (size - imageSize) / 2;
        g.drawImage(monochromeIcon, offset, offset, imageSize, imageSize, null);
        g.dispose();
        return out;
    }

    private static BufferedImage renderWearLauncherIcon(BufferedImage monochromeIcon, int size) {
        // Crop transparent padding first so the actual mark appears substantially larger on the round watch display.
        BufferedImage out = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        g.setComposite(AlphaComposite.Src);
        g.setColor(new Color(0, 0, 0, 0));
        g.fillRect(0, 0, size, size);
        g.setComposite(AlphaComposite.SrcOver);
        g.setClip(new Ellipse2D.Double(0, 0, size, size));
        g.setColor(BRAND_BACKGROUND);
        g.fill(new Ellipse2D.Double(0, 0, size, size));

        int minX = monochromeIcon.getWidth(), minY = monochromeIcon.getHeight();
        int maxX = -1, maxY = -1;
        for (int y = 0; y < monochromeIcon.getHeight(); y++) {
            for (int x = 0; x < monochromeIcon.getWidth(); x++) {
                if ((monochromeIcon.getRGB(x, y) >>> 24) > 24) {
                    minX = Math.min(minX, x); minY = Math.min(minY, y);
                    maxX = Math.max(maxX, x); maxY = Math.max(maxY, y);
                }
            }
        }
        if (maxX >= minX && maxY >= minY) {
            int sourceWidth = maxX - minX + 1;
            int sourceHeight = maxY - minY + 1;
            int imageSize = (int) Math.round(size * 0.97);
            double scale = Math.min((double) imageSize / sourceWidth, (double) imageSize / sourceHeight);
            int drawWidth = (int) Math.round(sourceWidth * scale);
            int drawHeight = (int) Math.round(sourceHeight * scale);
            int x = (size - drawWidth) / 2;
            int y = (size - drawHeight) / 2;
            g.drawImage(monochromeIcon, x, y, x + drawWidth, y + drawHeight,
                    minX, minY, maxX + 1, maxY + 1, null);
        }
        g.dispose();
        return out;
    }

    private static BufferedImage renderSquareIcon(BufferedImage source, int size) {
        BufferedImage out = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        g.drawImage(source, 0, 0, size, size, null);
        g.dispose();
        return out;
    }

    private static BufferedImage renderRoundIcon(BufferedImage source, int size) {
        BufferedImage out = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        g.setComposite(AlphaComposite.Src);
        g.setColor(new Color(0, 0, 0, 0));
        g.fillRect(0, 0, size, size);
        g.setClip(new Ellipse2D.Double(0, 0, size, size));
        g.drawImage(source, 0, 0, size, size, null);
        g.dispose();
        return out;
    }

    private static BufferedImage renderAdaptiveForeground(BufferedImage source, int size) {
        BufferedImage out = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        g.setComposite(AlphaComposite.Src);
        g.setColor(new Color(0, 0, 0, 0));
        g.fillRect(0, 0, size, size);
        int imageSize = (int) Math.round(size * 0.80);
        int offset = (size - imageSize) / 2;
        g.drawImage(source, offset, offset, imageSize, imageSize, null);
        g.dispose();
        return out;
    }

    /**
     * Extracts the metallic foreground mark from the official full-color app icon.
     * This keeps the launch screen artwork identical to the installed app icon,
     * instead of rendering the separate flat-white monochrome variant.
     */
    private static BufferedImage extractSplashMark(BufferedImage appIcon) {
        BufferedImage mark = new BufferedImage(
                appIcon.getWidth(), appIcon.getHeight(), BufferedImage.TYPE_INT_ARGB);
        int background = appIcon.getRGB(0, 0);
        int bgR = (background >>> 16) & 0xFF;
        int bgG = (background >>> 8) & 0xFF;
        int bgB = background & 0xFF;

        for (int y = 0; y < appIcon.getHeight(); y++) {
            for (int x = 0; x < appIcon.getWidth(); x++) {
                int pixel = appIcon.getRGB(x, y);
                int red = (pixel >>> 16) & 0xFF;
                int green = (pixel >>> 8) & 0xFF;
                int blue = pixel & 0xFF;
                int difference = Math.max(
                        Math.abs(red - bgR),
                        Math.max(Math.abs(green - bgG), Math.abs(blue - bgB))
                );
                if (difference <= 7) continue;

                int alpha = Math.min(255, Math.max(0, (difference - 5) * 255 / 210));
                mark.setRGB(x, y, (alpha << 24) | (pixel & 0x00FFFFFF));
            }
        }
        return mark;
    }

    private static BufferedImage renderWatchSplashMark(BufferedImage appIcon, int size) {
        BufferedImage source = extractSplashMark(appIcon);
        BufferedImage out = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        int minX = source.getWidth(), minY = source.getHeight();
        int maxX = -1, maxY = -1;
        for (int y = 0; y < source.getHeight(); y++) {
            for (int x = 0; x < source.getWidth(); x++) {
                if ((source.getRGB(x, y) >>> 24) > 18) {
                    minX = Math.min(minX, x);
                    minY = Math.min(minY, y);
                    maxX = Math.max(maxX, x);
                    maxY = Math.max(maxY, y);
                }
            }
        }
        if (maxX >= minX && maxY >= minY) {
            int sourceWidth = maxX - minX + 1;
            int sourceHeight = maxY - minY + 1;
            int targetSize = (int) Math.round(size * 0.97);
            double scale = Math.min((double) targetSize / sourceWidth, (double) targetSize / sourceHeight);
            int drawWidth = (int) Math.round(sourceWidth * scale);
            int drawHeight = (int) Math.round(sourceHeight * scale);
            int x = (size - drawWidth) / 2;
            int y = (size - drawHeight) / 2;
            g.drawImage(source, x, y, x + drawWidth, y + drawHeight,
                    minX, minY, maxX + 1, maxY + 1, null);
        }
        g.dispose();
        return out;
    }

    private static BufferedImage renderSplash(BufferedImage source, int width, int height) {
        BufferedImage out = new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        g.setColor(BRAND_BACKGROUND);
        g.fillRect(0, 0, width, height);

        // Enlarge the visible mark, not the transparent canvas around the monochrome source.
        int minX = source.getWidth(), minY = source.getHeight();
        int maxX = -1, maxY = -1;
        for (int y = 0; y < source.getHeight(); y++) {
            for (int x = 0; x < source.getWidth(); x++) {
                if ((source.getRGB(x, y) >>> 24) > 24) {
                    minX = Math.min(minX, x);
                    minY = Math.min(minY, y);
                    maxX = Math.max(maxX, x);
                    maxY = Math.max(maxY, y);
                }
            }
        }

        int targetSize = (int) Math.round(Math.min(width * 0.96, height * 1.88));
        if (maxX < minX || maxY < minY) {
            int x = (width - targetSize) / 2;
            int y = (height - targetSize) / 2;
            g.drawImage(source, x, y, targetSize, targetSize, null);
        } else {
            int sourceWidth = maxX - minX + 1;
            int sourceHeight = maxY - minY + 1;
            double scale = Math.min((double) targetSize / sourceWidth, (double) targetSize / sourceHeight);
            int drawWidth = (int) Math.round(sourceWidth * scale);
            int drawHeight = (int) Math.round(sourceHeight * scale);
            int x = (width - drawWidth) / 2;
            int y = (height - drawHeight) / 2;
            g.drawImage(source, x, y, x + drawWidth, y + drawHeight,
                    minX, minY, maxX + 1, maxY + 1, null);
        }
        g.dispose();
        return out;
    }

    private static Graphics2D qualityGraphics(BufferedImage image) {
        Graphics2D g = image.createGraphics();
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.setRenderingHint(RenderingHints.KEY_RENDERING, RenderingHints.VALUE_RENDER_QUALITY);
        g.setRenderingHint(RenderingHints.KEY_ANTIALIASING, RenderingHints.VALUE_ANTIALIAS_ON);
        return g;
    }

    private static void writePng(Path path, BufferedImage image) throws IOException {
        Files.createDirectories(path.getParent());
        if (!ImageIO.write(image, "png", path.toFile())) throw new IOException("Não foi possível gravar PNG: " + path);
    }
}
