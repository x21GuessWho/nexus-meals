import ExpoModulesCore
import Foundation
import ImageIO
import Vision

public class NexusLabelReaderModule: Module {
  public func definition() -> ModuleDefinition {
    Name("NexusLabelReader")

    AsyncFunction("recognize") { (uri: String) throws -> [[String: Any]] in
      guard let imageURL = URL(string: uri), imageURL.isFileURL else {
        throw NSError(domain: "NexusLabelReader", code: 1, userInfo: [NSLocalizedDescriptionKey: "Select a local image."])
      }
      let resolvedURL = imageURL.resolvingSymlinksInPath()
      let homePath = URL(fileURLWithPath: NSHomeDirectory()).resolvingSymlinksInPath().path + "/"
      guard resolvedURL.path.hasPrefix(homePath) else {
        throw NSError(domain: "NexusLabelReader", code: 2, userInfo: [NSLocalizedDescriptionKey: "Image must be inside this app's storage."])
      }
      let options: [CFString: Any] = [
        kCGImageSourceCreateThumbnailFromImageAlways: true,
        kCGImageSourceCreateThumbnailWithTransform: true,
        kCGImageSourceThumbnailMaxPixelSize: 2600,
        kCGImageSourceShouldCacheImmediately: true,
      ]
      guard let source = CGImageSourceCreateWithURL(resolvedURL as CFURL, nil),
        let image = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary) else {
        throw NSError(domain: "NexusLabelReader", code: 3, userInfo: [NSLocalizedDescriptionKey: "The image could not be read."])
      }
      let request = VNRecognizeTextRequest()
      request.recognitionLevel = .accurate
      request.usesLanguageCorrection = false
      let supported = try request.supportedRecognitionLanguages()
      let languages = ["en-US", "ro-RO"].filter { supported.contains($0) }
      if !languages.isEmpty { request.recognitionLanguages = languages }
      try VNImageRequestHandler(cgImage: image, options: [:]).perform([request])
      return (request.results ?? []).compactMap { observation -> [String: Any]? in
        guard let candidate = observation.topCandidates(1).first else { return nil }
        let bounds = observation.boundingBox
        return ["text": candidate.string, "x": bounds.minX, "y": bounds.minY, "width": bounds.width, "height": bounds.height]
      }
    }
  }
}
