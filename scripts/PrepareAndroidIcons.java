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
                writePng(splash, renderSplash(monoIcon, existing.getWidth(), existing.getHeight()));
                splashCount++;
            }
        }

        Path wearIconDir = root.resolve("android/wear/src/main/res/mipmap-nodpi");
        Files.createDirectories(wearIconDir);
        BufferedImage wearIcon = renderWearLauncherIcon(512);
        writePng(wearIconDir.resolve("ic_launcher.png"), wearIcon);
        writePng(wearIconDir.resolve("ic_launcher_round.png"), wearIcon);

        System.out.println("Ícones Meu Treino aplicados nas densidades Android.");
        System.out.println("Ícone adaptativo e monocromático Android 13+ configurados.");
        System.out.println("Telas de abertura atualizadas: " + splashCount);
    }

    private static BufferedImage renderWearLauncherIcon(int size) {
        BufferedImage out = new BufferedImage(size, size, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        g.setComposite(AlphaComposite.Src);
        g.setColor(new Color(0, 0, 0, 0));
        g.fillRect(0, 0, size, size);
        g.setComposite(AlphaComposite.SrcOver);
        g.setColor(BRAND_BACKGROUND);
        g.fill(new Ellipse2D.Double(size * 0.015, size * 0.015, size * 0.97, size * 0.97));
        g.setColor(new Color(255, 255, 255, 52));
        g.setStroke(new BasicStroke(size * 0.012f));
        g.draw(new Ellipse2D.Double(size * 0.035, size * 0.035, size * 0.93, size * 0.93));

        g.setColor(Color.WHITE);
        g.setStroke(new BasicStroke(size * 0.068f, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
        g.drawLine((int)(size * 0.12), (int)(size * 0.50), (int)(size * 0.88), (int)(size * 0.50));
        int plateWidth = (int)(size * 0.055);
        g.fillRoundRect((int)(size * 0.055), (int)(size * 0.21), plateWidth, (int)(size * 0.58), plateWidth, plateWidth);
        g.fillRoundRect((int)(size * 0.135), (int)(size * 0.29), plateWidth, (int)(size * 0.42), plateWidth, plateWidth);
        g.fillRoundRect((int)(size * 0.81), (int)(size * 0.29), plateWidth, (int)(size * 0.42), plateWidth, plateWidth);
        g.fillRoundRect((int)(size * 0.89), (int)(size * 0.21), plateWidth, (int)(size * 0.58), plateWidth, plateWidth);

        g.setStroke(new BasicStroke(size * 0.064f, BasicStroke.CAP_ROUND, BasicStroke.JOIN_ROUND));
        int[] xs = {(int)(size * 0.255), (int)(size * 0.39), (int)(size * 0.455),
            (int)(size * 0.515), (int)(size * 0.575), (int)(size * 0.645), (int)(size * 0.745)};
        int[] ys = {(int)(size * 0.50), (int)(size * 0.50), (int)(size * 0.27),
            (int)(size * 0.74), (int)(size * 0.38), (int)(size * 0.50), (int)(size * 0.50)};
        for (int i = 0; i < xs.length - 1; i++) g.drawLine(xs[i], ys[i], xs[i + 1], ys[i + 1]);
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

    private static BufferedImage renderSplash(BufferedImage source, int width, int height) {
        BufferedImage out = new BufferedImage(width, height, BufferedImage.TYPE_INT_ARGB);
        Graphics2D g = qualityGraphics(out);
        g.setColor(BRAND_BACKGROUND);
        g.fillRect(0, 0, width, height);
        int sourceSize = (int) Math.round(Math.min(width * 0.78, height * 1.65));
        int x = (width - sourceSize) / 2;
        int y = (height - sourceSize) / 2;
        g.drawImage(source, x, y, sourceSize, sourceSize, null);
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
