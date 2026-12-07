Pod::Spec.new do |spec|
  spec.name = 'NexusLabelReader'
  spec.version = '0.1.0'
  spec.summary = 'Private on-device label recognition'
  spec.homepage = 'https://developer.apple.com/documentation/vision'
  spec.author = 'Nexus Meals'
  spec.source = { :path => '.' }
  spec.platforms = { :ios => '16.4' }
  spec.swift_version = '5.9'
  spec.static_framework = true
  spec.dependency 'ExpoModulesCore'
  spec.source_files = '**/*.swift'
  spec.frameworks = 'Vision', 'ImageIO'
  spec.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
